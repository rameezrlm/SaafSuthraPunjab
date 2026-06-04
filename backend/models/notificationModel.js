const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true,
      maxlength: 120
    },

    message: {
      type: String,
      required: true,
      maxlength: 500
    },

    type: {
      type: String,
      enum: [
        "ORDER_UPDATE",
        "PRODUCT_APPROVED",
        "PRODUCT_REJECTED",
        "NEW_MESSAGE",
        "DONATION_REQUEST",
        "SMART_BIN_ALERT",
        "SYSTEM_ALERT",
        "OFFER_RECEIVED",
        "OFFER_UPDATED",
        "IMPACT_UPDATE"
      ],
      required: true
    },

    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },

    relatedModel: {
      type: String,
      enum: ["Product", "Order", "Chat", "SmartBin", null],
      default: null
    },

    isRead: {
      type: Boolean,
      default: false
    },

    readAt: {
      type: Date,
      default: null
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low"
    }
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);