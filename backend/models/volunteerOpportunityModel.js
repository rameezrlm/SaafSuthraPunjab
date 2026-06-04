const mongoose = require("mongoose");

const volunteerOpportunitySchema = new mongoose.Schema(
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
      maxlength: 500,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    date: {
      type: Date,
      required: true,
    },
    category: {
      type: String,
      enum: ["organizing", "sorting", "transporting", "other"],
      default: "other",
    },
    volunteersNeeded: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    volunteers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    status: {
      type: String,
      enum: ["open", "completed", "cancelled"],
      default: "open",
    },
  },
  { timestamps: true }
);

volunteerOpportunitySchema.index({ status: 1, date: 1, createdAt: -1 });

module.exports = mongoose.model("VolunteerOpportunity", volunteerOpportunitySchema);
