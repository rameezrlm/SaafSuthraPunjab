const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
  dustbinId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SmartDustbin',
    required: true,
  },
  type: {
    type: String,
    enum: ['FULL_BIN', 'OFFLINE', 'TAMPER', 'MAINTENANCE'],
    required: true,
  },
  section: {
    type: String,
    enum: ['paper', 'plastic', 'metal', 'others'],
    default: null,
  },
  message: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['active', 'resolved'],
    default: 'active',
  },
  resolvedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Alert', AlertSchema);
