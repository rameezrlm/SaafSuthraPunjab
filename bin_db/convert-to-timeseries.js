/**
 * Relife Smart Dustbin Native Time-Series Database Converter
 * 
 * This script drops existing standard collections for logs and telemetry
 * and recreates them as native MongoDB Time-Series collections.
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/relife_smart_dustbin';

// Load models to trigger registration
const SensorReading = require('./models/SensorReading');
const GPSLog = require('./models/GPSLog');
const DeviceLog = require('./models/DeviceLog');
const WastePrediction = require('./models/WastePrediction');
const SmartDustbin = require('./models/SmartDustbin');
const BinSections = require('./models/BinSections');

async function convertDatabase() {
  console.log('==================================================');
  console.log('     RELIFE NATIVE TIME-SERIES DB CONVERTER       ');
  console.log('==================================================');
  console.log(`Connecting to MongoDB at: ${MONGO_URI}...`);
  await mongoose.connect(MONGO_URI);
  console.log('Connected successfully.\n');

  const collectionsToConvert = [
    { name: 'sensorreadings', model: SensorReading },
    { name: 'gpslogs', model: GPSLog },
    { name: 'devicelogs', model: DeviceLog },
    { name: 'wastepredictions', model: WastePrediction }
  ];

  // 1. Drop existing standard collections if they exist
  const existingCollections = (await mongoose.connection.db.listCollections().toArray()).map(c => c.name);

  for (const col of collectionsToConvert) {
    if (existingCollections.includes(col.name)) {
      console.log(`[-] Existing standard collection "${col.name}" found. Dropping to enable time-series conversion...`);
      await mongoose.connection.db.dropCollection(col.name);
      console.log(`[✓] Dropped "${col.name}" successfully.`);
    } else {
      console.log(`[ ] Collection "${col.name}" does not exist yet.`);
    }
  }

  console.log('\n[2] Recreating collections natively as MongoDB Time-Series...');

  for (const col of collectionsToConvert) {
    console.log(`[+] Initializing native time-series structure for "${col.name}"...`);
    // Mongoose's createCollection uses the schema's options (including timeseries) to build the collection natively in MongoDB.
    await col.model.createCollection();
    console.log(`[✓] Native Time-Series Collection "${col.name}" created successfully!`);
  }

  // 3. Re-seed the simulator device so the simulator can run immediately
  console.log('\n[3] Seeding test devices into the newly converted database...');
  const testBinId = 'SIMULATOR-BIN-001';
  const testApiKey = 'relife_bin_simulator_super_secret_key_123';

  let bin = await SmartDustbin.findOne({ binId: testBinId });
  if (!bin) {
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
    console.log(`[✓] Seeded Smart Dustbin: ${testBinId}`);
  }

  let sectionsDoc = await BinSections.findOne({ dustbinId: bin._id });
  if (!sectionsDoc) {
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
    console.log(`[✓] Seeded BinSections threshold rules.`);
  }

  console.log('\n==================================================');
  console.log(' DATABASE CONVERTED NATIVELY TO TIME-SERIES!      ');
  console.log('==================================================');
  console.log('You can now run your API server and simulation.');
  console.log('==================================================\n');

  await mongoose.connection.close();
}

convertDatabase().catch(err => {
  console.error('Conversion Failed:', err);
  process.exit(1);
});
