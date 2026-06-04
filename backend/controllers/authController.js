const User = require("../models/UserModel");
const sendEmail = require("../utils/sendEmail");
const bcrypt = require("bcryptjs");

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);
    user.resetOTP = otp;
    user.resetOTPExpire = Date.now() + 3 * 60 * 1000; //3min

    await user.save();

    console.log(`\n=========================================`);
    console.log(`[DEVELOPMENT MODE] Password Reset OTP for ${email}: ${otp}`);
    console.log(`=========================================\n`);
    // Send email asynchronously in the background so forgot-password OTP returns instantly
    sendEmail(user.email, "Relife - Password Reset", otp).catch((emailErr) => {
      console.error("Email sending failed in background during forgotPassword:", emailErr);
    });

    res.json({
      success: true,
      message: "OTP sent to email"
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.verifyOTP = async (req, res) => {
  const { email, resetOTP } = req.body;
  const PendingUser = require("../models/PendingUserModel");
  const otpNumber = Number(resetOTP);

  // 1. Check if it's a Password Reset OTP (User model)
  let user = await User.findOne({
    email,
    resetOTP: otpNumber,
    resetOTPExpire: { $gt: Date.now() }
  });

  if (user) {
    user.isVerified = true;
    await user.save({ validateBeforeSave: false });
    return res.json({
      success: true,
      message: "OTP verified successfully for password reset.",
    });
  }

  // 2. Check if it's a Signup OTP (PendingUser model)
  let pendingUser = await PendingUser.findOne({
    email,
    otp: otpNumber
  });

  if (pendingUser) {
    // Create the actual user in the main DB
    await User.create({
      name: pendingUser.name,
      email: pendingUser.email,
      password: pendingUser.password, // already hashed in PendingUser
      phone: pendingUser.phone,
      avatar: pendingUser.avatar,
      role: pendingUser.role,
      isVerified: true,
    });
    // Remove from pending
    await PendingUser.deleteOne({ _id: pendingUser._id });

    return res.json({
      success: true,
      message: "OTP verified successfully. Your account is created, you can now log in.",
    });
  }

  // 3. If neither found
  return res.status(400).json({
    success: false,
    message: "Invalid or expired OTP"
  });
};


exports.resetPassword = async (req, res) => {
  const { email, resetOTP, password } = req.body;
  const user = await User.findOne({
    email,
    resetOTP: Number(resetOTP),
    resetOTPExpire: { $gt: Date.now() }
  });
  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired OTP"
    });
  }

  const isStrongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password);
  if (!isStrongPassword) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)."
    });
  }
  user.password = password;
  user.resetOTP = undefined;
  user.resetOTPExpire = undefined;
  await user.save();

  res.json({
    success: true,
    message: "Password reset successful"
  });

};

exports.resendOTP = async (req, res) => {
  try {
    const { email, mode } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);

    if (mode === "signup") {
      const PendingUser = require("../models/PendingUserModel");
      const pendingUser = await PendingUser.findOne({ email });
      if (!pendingUser) {
        return res.status(404).json({
          success: false,
          message: "Registration expired or not found. Please sign up again.",
        });
      }

      pendingUser.otp = otp;
      pendingUser.createdAt = Date.now(); // Reset MongoDB TTL timer (expires in 180s from now)
      await pendingUser.save();

      console.log(`\n=========================================`);
      console.log(`[DEVELOPMENT MODE] Resent Signup OTP for ${email}: ${otp}`);
      console.log(`=========================================\n`);

      sendEmail(email, "Relife - Verify your Account (Resend)", otp).catch((emailErr) => {
        console.error("Email sending failed in background during resend-signup:", emailErr);
      });

      return res.json({
        success: true,
        message: "OTP resent successfully. Please check your email.",
      });
    } else {
      // Default to forgot password mode
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      user.resetOTP = otp;
      user.resetOTPExpire = Date.now() + 3 * 60 * 1000; // 3 minutes
      await user.save();

      console.log(`\n=========================================`);
      console.log(`[DEVELOPMENT MODE] Resent Password Reset OTP for ${email}: ${otp}`);
      console.log(`=========================================\n`);

      sendEmail(email, "Relife - Password Reset (Resend)", otp).catch((emailErr) => {
        console.error("Email sending failed in background during resend-forgot:", emailErr);
      });

      return res.json({
        success: true,
        message: "OTP resent successfully. Please check your email.",
      });
    }
  } catch (error) {
    console.error("Resend OTP Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error during OTP resend",
    });
  }
};