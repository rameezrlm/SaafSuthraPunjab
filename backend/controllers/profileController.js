const bcrypt = require("bcryptjs");
const User = require("../models/UserModel");
const cloudinary = require("../utils/cloudinary");

exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password").lean();

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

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
      ngoProfileComplete = true; // Regular users are always "complete"
    }

    user.ngoProfileComplete = ngoProfileComplete;
    user.ngoStatus = ngoStatus;

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.updateMyProfile = async (req, res) => {
  try {
    const allowedUpdates = ["name", "email", "phone", "address", "about", "avatar", "gender", "dob", "showPhone", "notificationPreferences"];

    const updates = {};
    Object.keys(req.body).forEach((key) => {
      if (allowedUpdates.includes(key)) updates[key] = req.body[key];
    });

    // --- CLOUDINARY AVATAR UPLOAD ---
    if (updates.avatar) {
      const avatarData = typeof updates.avatar === 'object' ? updates.avatar.url : updates.avatar;

      if (avatarData && avatarData.startsWith('data:image')) {
        try {
          const result = await cloudinary.uploader.upload(avatarData, {
            folder: "relife/avatars",
          });
          updates.avatar = {
            public_id: result.public_id,
            url: result.secure_url,
          };
        } catch (err) {
          console.error("Avatar upload failed", err);
          delete updates.avatar;
        }
      } else if (avatarData && avatarData.startsWith('http')) {
        // If it's already an object with a URL, make sure it matches the model schema
        updates.avatar = typeof updates.avatar === 'object' && updates.avatar.public_id 
          ? updates.avatar 
          : { url: avatarData };
      }
    }
    // --------------------------------

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true, runValidators: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated",
      user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Update failed" });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Both old and new password are required" });
    }

    const isStrongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(newPassword);
    if (!isStrongPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)."
      });
    }

    // Must use .select('+password') because the field has select:false in schema
    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Google-OAuth users may have no password set
    if (!user.password) {
      return res.status(400).json({ success: false, message: "Your account uses Google Sign-In. Password change is not available." });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Current password is incorrect" });
    }

    user.password = newPassword; // pre-save hook hashes it
    await user.save();

    res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ success: false, message: "Password change failed" });
  }
};

exports.deleteMyAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Load models
    const Product = require("../models/productModel");
    const Review = require("../models/reviewModel");
    const Ngo = require("../models/ngoModel");
    const Report = require("../models/reportModel");
    const WishList = require("../models/wishListModel");
    const Notification = require("../models/notificationModel");
    const Conversation = require("../models/ConversationModel");
    const Message = require("../models/MessageModel");

    // 2. Cascade delete standard models
    await Product.deleteMany({ seller: userId });
    await Review.deleteMany({ user: userId });
    await Ngo.deleteMany({ user: userId });
    await Report.deleteMany({ reporter: userId });
    await Report.deleteMany({ reportedUser: userId });
    await WishList.deleteMany({ user: userId });
    await Notification.deleteMany({ recipient: userId });

    // 3. Cascade delete user conversations & messages
    const userConversations = await Conversation.find({
      $or: [{ creator: userId }, { recipient: userId }]
    });
    for (const conv of userConversations) {
      await Message.deleteMany({ conversationId: conv._id });
      await Conversation.findByIdAndDelete(conv._id);
    }

    // 4. Delete the User profile
    await User.findByIdAndDelete(userId);

    // 5. Force log out socket if active
    try {
      const socketHelper = require("../utils/socket");
      socketHelper.getIo().to(userId).emit("forceLogout");
    } catch (socketErr) {
      console.warn("Socket notification skipped on profile deletion:", socketErr.message);
    }

    res.status(200).json({
      success: true,
      message: "Account and all associated products, reviews, chats, and notifications have been deleted permanently."
    });
  } catch (error) {
    console.error("Delete my account cascade error:", error);
    res.status(500).json({ success: false, message: "Delete failed" });
  }
};

exports.getUserProfileByAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.createNGOProfile = async (req, res) => {
  try {
    const NGO = require("../models/ngoModel");
    const {
      orgName: organizationName,
      registrationNo: registrationNumber,
      orgType: ngoType,
      mission: organizationDescription,
      contactName,
      phone: contactPhone,
      address: addressLine1,
      city,
      website
    } = req.body;

    const ngoData = {
      user: req.user.id,
      organizationName,
      registrationNumber,
      ngoType,
      organizationDescription,
      contactName,
      contactPhone,
      addressLine1,
      city,
      website,
      // Default some required fields since frontend doesn't provide them
      yearEstablished: 2020,
      focusArea: 'General',
      numberOfBeneficiaries: 100,
      contactRole: 'Representative',
      contactEmail: req.user.email,
      state: city,
      zipCode: '00000',
      country: 'Pakistan',
      registrationCertificate: 'pending',
    };

    const ngo = await NGO.create(ngoData);

    // Also update User model to ensure role is ngo
    const User = require("../models/UserModel");
    await User.findByIdAndUpdate(req.user.id, { role: "ngo" });

    res.status(201).json({
      success: true,
      message: "NGO profile created successfully",
      ngo
    });
  } catch (error) {
    console.error("NGO Create Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.reportUser = async (req, res) => {
  try {
    const Report = require("../models/reportModel");
    const { reportedUserId, reason, details } = req.body;
    
    if (!reportedUserId || !reason) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const report = await Report.create({
      reporter: req.user._id,
      reportedUser: reportedUserId,
      reason,
      details
    });

    res.status(201).json({ success: true, message: "Report submitted successfully", report });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.disconnectGoogle = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("+password");
    
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.password === "google-oauth") {
      return res.status(400).json({ 
        success: false, 
        message: "You must set a password before disconnecting your Google account" 
      });
    }

    user.googleId = undefined;
    await user.save();

    res.status(200).json({ success: true, message: "Google account disconnected successfully" });
  } catch (error) {
    console.error("Google disconnect error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.getVerifiedNGOs = async (req, res) => {
  try {
    const Ngo = require("../models/ngoModel");
    const ngos = await Ngo.find({ verificationStatus: "approved" }).populate("user", "name email");
    res.status(200).json({
      success: true,
      ngos
    });
  } catch (error) {
    console.error("Get Verified NGOs Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};