const mongoose = require('mongoose');

const BinSectionsSchema = new mongoose.Schema(
  {
    dustbinId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SmartDustbin',
      required: true,
      unique: true,
    },
    sections: [
      {
        type: {
          type: String,
          enum: ['paper', 'plastic', 'metal', 'others'],
          required: true,
        },
        fillLevel: {
          type: Number,
          default: 0,
          min: 0,
          max: 100,
        },
        threshold: {
          type: Number,
          default: 80,
          min: 0,
          max: 100,
        },
        lastUpdated: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('BinSections', BinSectionsSchema);
