const mongoose = require("mongoose");

const impactUpdateSchema = new mongoose.Schema(
  {
    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    ngoName: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      maxlength: 1500,
    },
    imageUrl: {
      type: String,
      default: "",
    },
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
  },
  { timestamps: true }
);

impactUpdateSchema.index({ createdAt: -1 });

module.exports = mongoose.model("ImpactUpdate", impactUpdateSchema);
