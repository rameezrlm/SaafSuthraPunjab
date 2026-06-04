const User = require("../models/UserModel");

const signUpUser = async (req, res) => {
  try {
    const { name, email, password, phone, avatar, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    const isStrongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password);
    if (!isStrongPassword) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)."
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);
    const PendingUser = require("../models/PendingUserModel");

    // Clear any previous pending registrations for this email
    await PendingUser.deleteMany({ email });

    await PendingUser.create({
      name,
      email,
      password, 
      phone,
      avatar,
      role: role || "user",
      otp: otp,
    });

    console.log(`\n=========================================`);
    console.log(`[DEVELOPMENT MODE] OTP for ${email}: ${otp}`);
    console.log(`=========================================\n`);

    const sendEmail = require("../utils/sendEmail");
    // Send email asynchronously in the background so signup returns instantly
    sendEmail(email, "Relife - Verify your Account", otp).catch((emailErr) => {
      console.error("Email sending failed in background during signup:", emailErr);
    });

    res.status(201).json({
      success: true,
      message: "User registration initiated. Please check your email for the OTP.",
      user: {
        name,
        email,
        role: role || "user",
      },
    });
  } catch (error) {
    console.error("Signup Error:", error);
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors || {})[0];
      return res.status(400).json({
        success: false,
        message: firstError?.message || "Validation failed",
      });
    }
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

module.exports = signUpUser;