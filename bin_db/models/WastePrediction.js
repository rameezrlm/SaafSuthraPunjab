const mongoose = require('mongoose');

const WastePredictionSchema = new mongoose.Schema(
  {
    dustbinId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SmartDustbin',
      required: true,
    },
    predictedClass: {
      type: String,
      enum: ['paper', 'plastic', 'metal', 'others'],
      required: true,
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    imageUrl: {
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

// Indexes to speed up prediction charts and history fetching
WastePredictionSchema.index({ dustbinId: 1, timestamp: -1 });
WastePredictionSchema.index({ dustbinId: 1, predictedClass: 1, timestamp: -1 });

module.exports = mongoose.model('WastePrediction', WastePredictionSchema);

