const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.ObjectId, ref: "Conversation" },
  sender: { type: mongoose.Schema.ObjectId, ref: "User" },
  text: { type: String },
  image: { type: String, default: "" },
  status: { 
    type: String, 
    enum: ["sent", "delivered", "seen"], 
    default: "sent" 
  },
  createdAt: { type: Date, default: Date.now },
  offer: { type: mongoose.Schema.ObjectId, ref: "Offer" },
  deletedFor: [{ type: mongoose.Schema.ObjectId, ref: "User" }],
  isDeleted: { type: Boolean, default: false }
});

module.exports = mongoose.model("Message", messageSchema);
