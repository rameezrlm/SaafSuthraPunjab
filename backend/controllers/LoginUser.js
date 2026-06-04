const User = require("../models/UserModel");
const bcrypt = require("bcryptjs");
const sendEmail = require("../utils/sendEmail");

const loginUser = async (req, res) => {
  try {
    const { email, password, roleHint } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password required" });
    }
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    // Check if temporary ban has expired, lift it automatically
    if (user.bannedUntil && user.bannedUntil <= Date.now()) {
      user.bannedUntil = null;
      user.banReason = "";
      await user.save();
    }

    if (roleHint && user.role !== roleHint && user.role !== "admin") {
      const article = user.role === 'ngo' ? 'an' : 'a';
      return res.status(403).json({ success: false, message: `Account exists, but it is registered as ${article} ${user.role.toUpperCase()}. Please login using the correct tab.` });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
    if (user.isVerified === false) {
      return res.status(401).json({ success: false, message: "Please verify your email before logging in." });
    }

    // Admin login OTP flow
    if (user.role === "admin") {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.resetOTP = otp;
      user.resetOTPExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
      await user.save();

      // Print to server console so developer/admin can bypass Resend email limitations easily
      console.log(`[ADMIN OTP LOG] Generated OTP for admin login (${user.email}): ${otp}`);

      try {
        await sendEmail(
          user.email,
          "Relife Admin Login - Verification OTP",
          `Your Relife Admin login verification OTP is: ${otp}. It is valid for 10 minutes.`
        );
      } catch (emailErr) {
        console.error("Failed to send admin login OTP email", emailErr);
      }

      return res.status(200).json({
        success: true,
        requireOTP: true,
        email: user.email,
        message: "Admin credentials verified. Verification OTP sent to email."
      });
    }

    const token = user.getJWTToken();
    
    let ngoStatus = null;
    let ngoProfileComplete = false;
    
    if (user.role === 'ngo') {
      const Ngo = require("../models/ngoModel");
      const ngoProfile = await Ngo.findOne({ user: user._id });
      if (ngoProfile) {
        ngoProfileComplete = true;
        ngoStatus = ngoProfile.verificationStatus;
      }
    } else {
      ngoProfileComplete = true; 
    }

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        bannedUntil: user.bannedUntil,
        banReason: user.banReason,
        avatar: user.avatar?.url || user.avatar || "",
        ngoProfileComplete,
        ngoStatus,
        isSuperAdmin: user.isSuperAdmin || false,
      },
    });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server error: " + error.message });
  }
};

const verifyAdminOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email, role: "admin" }).select("+password");
    if (!user) {
      return res.status(404).json({ success: false, message: "Admin account not found" });
    }

    if (user.resetOTP !== otp || user.resetOTPExpire < Date.now()) {
      return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
    }

    // Clear OTP
    user.resetOTP = undefined;
    user.resetOTPExpire = undefined;
    await user.save();

    const token = user.getJWTToken();

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar?.url || user.avatar || "",
        ngoProfileComplete: true,
        ngoStatus: null,
        isSuperAdmin: user.isSuperAdmin || false,
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server error: " + error.message });
  }
};

module.exports = {
  loginUser,
  verifyAdminOTP
};