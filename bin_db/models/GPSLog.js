const mongoose = require('mongoose');

const GPSLogSchema = new mongoose.Schema(
  {
    dustbinId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SmartDustbin',
      required: true,
    },
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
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

// Optimize historical location tracking queries
GPSLogSchema.index({ dustbinId: 1, timestamp: -1 });

module.exports = mongoose.model('GPSLog', GPSLogSchema);

