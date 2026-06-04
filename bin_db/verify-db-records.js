/**
 * Relife Smart Dustbin Database Verification Audit
 * 
 * This script connects to the local MongoDB database and audits the 
 * results of the simulation to verify database integrity.
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/relife_smart_dustbin';

const SmartDustbin = require('./models/SmartDustbin');
const BinSections = require('./models/BinSections');
const SensorReading = require('./models/SensorReading');
const Alert = require('./models/Alert');

async function auditDatabase() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log(`Connected to database: ${mongoose.connection.name}\n`);

  // 1. Dustbins Audit
  const totalBins = await SmartDustbin.countDocuments();
  console.log(`[1] Smart Dustbins Collection:`);
  console.log(`    - Total Dustbins: ${totalBins}`);
  const simBin = await SmartDustbin.findOne({ binId: 'SIMULATOR-BIN-001' });
  if (simBin) {
    console.log(`    - Simulator Dustbin Found:`);
    console.log(`      * Name:   ${simBin.name}`);
    console.log(`      * Status: ${simBin.status}`);
    console.log(`      * Last Heartbeat: ${simBin.lastHeartbeat}`);
  } else {
    console.log(`    - WARNING: Simulator Dustbin (SIMULATOR-BIN-001) not found.`);
  }

  // 2. Sections Audit
  console.log(`\n[2] Live Bin Sections Capacity:`);
  if (simBin) {
    const sectionsDoc = await BinSections.findOne({ dustbinId: simBin._id });
    if (sectionsDoc) {
      sectionsDoc.sections.forEach(s => {
        console.log(`    - ${s.type.toUpperCase().padEnd(8)} | Current Fill: ${s.fillLevel}% | Threshold: ${s.threshold}% | Last Updated: ${s.lastUpdated}`);
      });
    } else {
      console.log(`    - WARNING: BinSections not found for simulator device.`);
    }
  }

  // 3. Sensor Readings (Time-series) Audit
  console.log(`\n[3] Sensor Readings (Time-Series) Audit:`);
  const totalReadings = await SensorReading.countDocuments();
  console.log(`    - Total Readings Ingested: ${totalReadings}`);
  
  if (simBin) {
    const binReadingsCount = await SensorReading.countDocuments({ dustbinId: simBin._id });
    console.log(`    - Readings from SIMULATOR-BIN-001: ${binReadingsCount}`);

    console.log(`    - Latest 5 Readings:`);
    const latestReadings = await SensorReading.find({ dustbinId: simBin._id })
      .sort({ timestamp: -1 })
      .limit(5);

    latestReadings.forEach(r => {
      console.log(`      * Section: ${r.section.padEnd(8)} | Type: ${r.sensorType.padEnd(10)} | Value: ${r.value}% | Time: ${r.timestamp.toISOString()}`);
    });
  }

  // 4. Alerts Audit
  console.log(`\n[4] System Alerts Audit:`);
  const totalAlerts = await Alert.countDocuments();
  console.log(`    - Total Alerts in DB: ${totalAlerts}`);

  const activeAlerts = await Alert.find({ status: 'active' }).populate('dustbinId', 'binId');
  console.log(`    - Active Alerts (${activeAlerts.length}):`);
  activeAlerts.forEach(a => {
    const binIdStr = a.dustbinId ? a.dustbinId.binId : 'SYSTEM';
    const sectionStr = a.section || 'general';
    console.log(`      * [ACTIVE]   Bin: ${binIdStr.padEnd(18)} | Section: ${sectionStr.padEnd(8)} | Msg: "${a.message}"`);
  });

  const resolvedAlerts = await Alert.find({ status: 'resolved' }).populate('dustbinId', 'binId');
  console.log(`    - Resolved Alerts (${resolvedAlerts.length}):`);
  resolvedAlerts.forEach(a => {
    const binIdStr = a.dustbinId ? a.dustbinId.binId : 'SYSTEM';
    const sectionStr = a.section || 'general';
    console.log(`      * [RESOLVED] Bin: ${binIdStr.padEnd(18)} | Section: ${sectionStr.padEnd(8)} | Msg: "${a.message}" | Resolved: ${a.resolvedAt}`);
  });

  console.log(`\n==================================================`);
  console.log('Database verification audit finished successfully.');
  console.log(`==================================================`);

  await mongoose.connection.close();
}

auditDatabase().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
