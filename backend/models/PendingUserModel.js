const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const pendingUserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    phone: String,
    password: {
      type: String,
      required: true,
      minLength: 6,
    },
    avatar: {
      public_id: { type: String, default: "" },
      url: { type: String, default: "https://res.cloudinary.com/dehpvqbky/image/upload/v1779733230/relife/assets/default_avatar.png" },
    },
    role: {
      type: String,
      enum: ["user", "ngo"],
      default: "user",
    },
    otp: {
      type: Number,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 180, // Document automatically deletes after 3 minutes (180 seconds)
    },
  }
);

module.exports = mongoose.model("PendingUser", pendingUserSchema);
