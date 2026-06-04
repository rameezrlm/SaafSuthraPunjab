const mongoose = require('mongoose');

const SensorReadingSchema = new mongoose.Schema(
  {
    dustbinId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SmartDustbin',
      required: true,
    },
    sensorType: {
      type: String,
      required: true,
      trim: true,
    },
    value: {
      type: Number,
      required: true,
    },
    section: {
      type: String,
      enum: ['paper', 'plastic', 'metal', 'others', 'general'],
      default: 'general',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // Native MongoDB Time-Series collection optimization (MongoDB >= 5.0)
    // Highly optimizes storage compression and query speed for high-frequency measurements.
    timeseries: {
      timeField: 'timestamp',
      metaField: 'dustbinId',
      granularity: 'seconds',
    },
  }
);

// Fallback compound indexes (ensures ultra-fast index-scans for chart analytics even on standard collections)
SensorReadingSchema.index({ dustbinId: 1, timestamp: -1 });
SensorReadingSchema.index({ dustbinId: 1, sensorType: 1, timestamp: -1 });

module.exports = mongoose.model('SensorReading', SensorReadingSchema);

