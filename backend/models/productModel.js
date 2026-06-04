const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    mainCategory: {
      type: String,
      required: true,
      trim: true,
    },

    subCategory: {
      type: String,
      required: true,
      trim: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },
    listingType: {
      type: String,
      enum: ["sell", "donate"],
      required: true,
    },
    designatedNgo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    condition: {
      type: String,
      enum: ["New", "Like New", "Good", "Fair", "Used", "Refurbished"],
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 1,
    },

    location: {
      city: {
        type: String,
        required: true,
      },
      state: String,
      country: {
        type: String,
        required: true,
      },
      coords: [Number], // [latitude, longitude]
    },

    specifications: {
      material: String,
      dimensions: String,
      year: String,
      weight: String,
    },

    images: [
      {
        public_id: String,
        url: String,
      },
    ],
    status: {
      type: String,
      enum: ["pending", "available", "sold", "reserved", "inactive"],
      default: "pending",
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },
    isPremium: {
      type: Boolean,
      default: false,
    },
    premiumReceipt: {
      type: String,
      default: "",
    },
    premiumStatus: {
      type: String,
      enum: ["none", "pending", "approved", "rejected"],
      default: "none",
    },
    contactName: {
      type: String,
      trim: true,
    },
    contactPhone: {
      type: String,
      trim: true,
    },

    views: {
      type: Number,
      default: 0,
    },
    viewedBy: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

productSchema.index({ mainCategory: 1 });
productSchema.index({ subCategory: 1 });
productSchema.index({ price: 1 });
productSchema.index({ status: 1 });
productSchema.index({ "location.city": 1 });
productSchema.index({ title: "text", description: "text" });
module.exports = mongoose.model("Product", productSchema);
