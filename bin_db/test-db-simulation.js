/**
 * Relife Smart Dustbin Database Simulator & Tester
 * 
 * This script simulates an ESP32 or Raspberry Pi hardware device sending high-frequency
 * sensor readings (ultrasonic fill levels) to the Relife Backend API server.
 * 
 * Usage:
 *   node test-db-simulation.js [--ms <interval_in_ms>] [--duration <duration_in_seconds>]
 * 
 * Example:
 *   node test-db-simulation.js --ms 500 --duration 60
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const http = require('http');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/relife_smart_dustbin';
const PORT = process.env.PORT || 3000;
const API_URL = `http://localhost:${PORT}/api/device/upload-reading`;

// Parse command line arguments
const args = process.argv.slice(2);
let intervalMs = 1000;
let durationSeconds = Infinity;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--ms' && args[i + 1]) {
    intervalMs = parseInt(args[i + 1], 10);
    i++;
  } else if (args[i] === '--duration' && args[i + 1]) {
    durationSeconds = parseInt(args[i + 1], 10);
    i++;
  }
}

// Load Models
const SmartDustbin = require('./models/SmartDustbin');
const BinSections = require('./models/BinSections');

/**
 * Robust HTTP POST helper with zero external dependencies
 */
function postRequest(url, headers, body) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const postData = JSON.stringify(body);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || 80,
      path: urlObj.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          resolve({ statusCode: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ statusCode: res.statusCode, body: responseData });
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    req.write(postData);
    req.end();
  });
}

/**
 * Seeds a test dustbin and verify sections
 */
async function seedSimulatorDevice() {
  console.log('\n[1/3] Connecting to MongoDB to seed test device...');
  await mongoose.connect(MONGO_URI);
  console.log(`Connected to MongoDB successfully: ${mongoose.connection.name}`);

  const testBinId = 'SIMULATOR-BIN-001';
  const testApiKey = 'relife_bin_simulator_super_secret_key_123';

  // Check if test bin exists
  let bin = await SmartDustbin.findOne({ binId: testBinId });
  if (!bin) {
    console.log(`> Test Smart Dustbin not found. Seeding "${testBinId}"...`);
    bin = new SmartDustbin({
      binId: testBinId,
      name: 'Tech Lab Simulator Dustbin',
      location: {
        latitude: 33.6844,
        longitude: 73.0479,
        address: 'Sector H-9, Islamabad, Pakistan',
      },
      apiKey: testApiKey,
      status: 'active',
    });
    await bin.save();
    console.log(`> Created test Smart Dustbin with API Key: ${testApiKey}`);
  } else {
    console.log(`> Test Smart Dustbin already exists. API Key: ${bin.apiKey}`);
  }

  // Ensure sections doc exists
  let sectionsDoc = await BinSections.findOne({ dustbinId: bin._id });
  if (!sectionsDoc) {
    console.log(`> Creating default BinSections structure with 80% threshold...`);
    sectionsDoc = new BinSections({
      dustbinId: bin._id,
      sections: [
        { type: 'paper', fillLevel: 0, threshold: 80, lastUpdated: new Date() },
        { type: 'plastic', fillLevel: 0, threshold: 80, lastUpdated: new Date() },
        { type: 'metal', fillLevel: 0, threshold: 80, lastUpdated: new Date() },
        { type: 'others', fillLevel: 0, threshold: 80, lastUpdated: new Date() },
      ],
    });
    await sectionsDoc.save();
    console.log(`> Seeded bin sections successfully.`);
  }

  // Close direct Mongoose connection so it doesn't conflict with server
  await mongoose.connection.close();
  console.log('MongoDB connection released. Setup complete.');
  return { binId: testBinId, apiKey: bin.apiKey };
}

/**
 * Main simulation runner
 */
async function runSimulation(deviceInfo) {
  console.log('\n[2/3] Starting Hardware Telemetry Simulation...');
  console.log(`--------------------------------------------------`);
  console.log(`Device ID:      ${deviceInfo.binId}`);
  console.log(`API Key:        ${deviceInfo.apiKey}`);
  console.log(`Post URL:       ${API_URL}`);
  console.log(`Interval:       ${intervalMs}ms`);
  console.log(`Duration:       ${durationSeconds === Infinity ? 'Infinite' : durationSeconds + 's'}`);
  console.log(`--------------------------------------------------`);
  console.log(`Simulation is running. Press Ctrl+C to terminate.\n`);

  // Section levels representation
  const sections = {
    paper: { val: 10, dir: 1, step: 2, limit: 95 },
    plastic: { val: 20, dir: 1, step: 3, limit: 95 },
    metal: { val: 5, dir: 1, step: 1.5, limit: 95 },
    others: { val: 35, dir: 1, step: 4, limit: 95 }
  };

  let iteration = 0;
  const startTime = Date.now();
  let alertTriggered = false;

  const timer = setInterval(async () => {
    iteration++;

    // Calculate time elapsed
    const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
    if (elapsedSeconds >= durationSeconds) {
      console.log(`\nSimulation duration limit (${durationSeconds}s) reached. Stopping.`);
      clearInterval(timer);
      process.exit(0);
    }

    // Update Simulated Levels (oscillates up and down to trigger/resolve thresholds)
    for (const key of Object.keys(sections)) {
      const s = sections[key];
      s.val += s.dir * (s.step + Math.random() * 2); // add step + small fluctuation

      if (s.val >= s.limit) {
        s.val = s.limit;
        s.dir = -1; // Start emptying
        console.log(`\n[ALERT TRIGGER] Simulated ${key} section hit FULL capacity (${Math.round(s.val)}%)!`);
      } else if (s.val <= 0) {
        s.val = 0;
        s.dir = 1; // Start filling again
        console.log(`\n[CLEARED EVENT] Simulated ${key} section was emptied (0%)!`);
      }
    }

    // Prepare payload
    const payload = {
      readings: [
        { sensorType: 'ultrasonic', value: Math.round(sections.paper.val), section: 'paper' },
        { sensorType: 'ultrasonic', value: Math.round(sections.plastic.val), section: 'plastic' },
        { sensorType: 'ultrasonic', value: Math.round(sections.metal.val), section: 'metal' },
        { sensorType: 'ultrasonic', value: Math.round(sections.others.val), section: 'others' }
      ],
      // Add slight GPS noise to test live GPS updates
      latitude: 33.6844 + (Math.random() - 0.5) * 0.0004,
      longitude: 73.0479 + (Math.random() - 0.5) * 0.0004
    };

    const headers = {
      'x-device-api-key': deviceInfo.apiKey
    };

    const reqStartTime = Date.now();

    try {
      const response = await postRequest(API_URL, headers, payload);
      const latency = Date.now() - reqStartTime;

      if (response.statusCode === 200) {
        // Output clean status line
        process.stdout.write(
          `[#${iteration.toString().padStart(4, '0')}] ` +
          `Time: ${elapsedSeconds}s | ` +
          `Paper: ${payload.readings[0].value.toString().padStart(2)}% | ` +
          `Plastic: ${payload.readings[1].value.toString().padStart(2)}% | ` +
          `Metal: ${payload.readings[2].value.toString().padStart(2)}% | ` +
          `Others: ${payload.readings[3].value.toString().padStart(2)}% | ` +
          `Latency: ${latency}ms | Status: Success\r`
        );
      } else {
        console.error(`\n[ERROR #${iteration}] Server responded with status ${response.statusCode}:`, response.body);
      }
    } catch (err) {
      console.error(`\n[CONNECTION ERROR #${iteration}] Failed to contact API server: ${err.message}`);
      console.error(`Ensure your Express API server is running on port ${PORT}!`);
    }

  }, intervalMs);
}

// Execute setup then start
seedSimulatorDevice()
  .then(runSimulation)
  .catch(err => {
    console.error('Fatal Initialization Error:', err);
    process.exit(1);
  });
