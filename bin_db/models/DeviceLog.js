const mongoose = require('mongoose');

const DeviceLogSchema = new mongoose.Schema(
  {
    dustbinId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SmartDustbin',
      required: true,
    },
    logLevel: {
      type: String,
      enum: ['info', 'warn', 'error'],
      default: 'info',
    },
    message: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // Native MongoDB Time-Series collection optimization
    timeseries: {
      timeField: 'timestamp',
      metaField: 'dustbinId',
      granularity: 'seconds',
    },
  }
);

// Indexing for high performance when viewing hardware errors/logs
DeviceLogSchema.index({ dustbinId: 1, timestamp: -1 });
DeviceLogSchema.index({ dustbinId: 1, logLevel: 1, timestamp: -1 });

module.exports = mongoose.model('DeviceLog', DeviceLogSchema);

