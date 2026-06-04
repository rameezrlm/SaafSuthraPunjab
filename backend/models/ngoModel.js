const mongoose = require("mongoose");

const ngoSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    organizationName: {
      type: String,
      required: true,
      trim: true,
    },

    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    yearEstablished: {
      type: Number,
      min: 1800,
      required: true,
      max: new Date().getFullYear(),
    },

    ngoType: {
      type: String,
      required: true,
      trim: true,
    },

    focusArea: {
      type: String,
      required: true,
      trim: true,
    },

    website: {
      type: String,
    },

    numberOfBeneficiaries: {
      type: Number,
      min: 1,
      required: true,
    },

    organizationDescription: {
      type: String,
      maxlength: 1000,
      required: true,
    },

    contactName: {
      type: String,
      required: true,
    },
    contactRole: {
      type: String,
      required: true,
    },
    contactPhone: {
      type: String,
      required: true,
    },
    contactEmail: {
      type: String,
      required: true,
    },

    addressLine1: {
      type: String,
      required: true,
    },
    addressLine2: String,
    city: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    zipCode: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },

    registrationCertificate: {
      type: String,
      required: true,
    },

    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    verifiedAt: Date,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Ngo", ngoSchema);
