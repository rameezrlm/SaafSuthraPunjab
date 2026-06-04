const mongoose = require('mongoose');

const DustbinImageSchema = new mongoose.Schema({
  dustbinId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SmartDustbin',
    required: true,
  },
  cloudinaryPublicId: {
    type: String,
    required: true,
  },
  imageUrl: {
    type: String,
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
});

module.exports = mongoose.model('DustbinImage', DustbinImageSchema);
