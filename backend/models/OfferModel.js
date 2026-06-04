const mongoose = require("mongoose");

const offerSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.ObjectId, ref: "Product", required: true },
  buyer: { type: mongoose.Schema.ObjectId, ref: "User", required: true },
  seller: { type: mongoose.Schema.ObjectId, ref: "User", required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ["pending", "accepted", "rejected"], 
    default: "pending" 
  },
  note: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Offer", offerSchema);
