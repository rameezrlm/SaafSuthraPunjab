const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "ngo", "admin"],
      default: "user",
    },
    status: {
      type: String,
      enum: ["active", "blocked"],
      default: "active",
    },
    bannedUntil: {
      type: Date,
      default: null,
    },
    banReason: {
      type: String,
      default: "",
    },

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
    location: String,
    address: String,
    about: String,
    dob: Date,
    gender: String,

    password: {
      type: String,
      required: true,
      minLength: 6,
      select: false,
    },
    resetOTP: {
      type: String
    },

    resetOTPExpire: {
      type: Date
    },
    avatar: {
      public_id: { type: String, default: "" },
      url: { type: String, default: "https://res.cloudinary.com/dehpvqbky/image/upload/v1779733230/relife/assets/default_avatar.png" },
    },
    googleId: String,

    isVerified: {
      type: Boolean,
      default: true,
    },
    isSuperAdmin: {
      type: Boolean,
      default: false,
    },
    showPhone: {
      type: Boolean,
      default: true,
    },
    notificationPreferences: {
      emailNotifs: { type: Boolean, default: true },
      messageNotifs: { type: Boolean, default: true },
      adActivityNotifs: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.getJWTToken = function () {
  return jwt.sign(
    { id: this._id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

module.exports = mongoose.model("User", userSchema);