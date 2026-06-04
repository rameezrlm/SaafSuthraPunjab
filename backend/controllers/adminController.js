const User = require("../models/UserModel");
const Product = require("../models/productModel");
const Review = require("../models/reviewModel");
const socketHelper = require("../utils/socket");

exports.getDashboardStats = async (req, res) => {
  try {
    const users = await User.countDocuments({ role: "user" });
    const ngos = await User.countDocuments({ role: "ngo" });
    const products = await Product.countDocuments();
    const featuredAds = await Product.countDocuments({ isFeatured: true });
    const pendingDonations = await Product.countDocuments({ status: "pending", listingType: "donate" });
    const reviews = await Review.countDocuments();

    // Calculate dynamic platform growth for the past 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const growthAggregation = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          role: "user"
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 }
      }
    ]);

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const growthMap = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const mLabel = months[d.getMonth()];
      growthMap[mLabel] = 0;
    }

    growthAggregation.forEach(item => {
      const mLabel = months[item._id.month - 1];
      if (growthMap[mLabel] !== undefined) {
        growthMap[mLabel] = item.count;
      }
    });

    const platformGrowth = Object.keys(growthMap).map(m => ({
      month: m,
      users: growthMap[m]
    }));

    res.json({
      success: true,
      stats: { 
        users, 
        ngos,
        products, 
        featuredAds, 
        pendingDonations, 
        reviews,
        binWarnings: 0,
        platformGrowth
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").lean();
    
    // Count listings and donations dynamically for each user
    const userStats = await Product.aggregate([
      {
        $group: {
          _id: { seller: "$seller", type: "$listingType" },
          count: { $sum: 1 }
        }
      }
    ]);

    const statsMap = {};
    userStats.forEach(stat => {
      if (stat._id.seller) {
        const sellerId = stat._id.seller.toString();
        const type = stat._id.type; // 'sell' or 'donate'
        if (!statsMap[sellerId]) {
          statsMap[sellerId] = { listings: 0, donations: 0 };
        }
        if (type === "sell") {
          statsMap[sellerId].listings = stat.count;
        } else if (type === "donate") {
          statsMap[sellerId].donations = stat.count;
        }
      }
    });

    const enrichedUsers = users.map(user => {
      const uStats = statsMap[user._id.toString()] || { listings: 0, donations: 0 };
      return {
        ...user,
        listingsCount: uStats.listings,
        donationsCount: uStats.donations
      };
    });

    res.json({ success: true, users: enrichedUsers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { role, status, bannedUntil, banReason } = req.body;
    
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Security: Non-SuperAdmin cannot perform CRUD operations on the Super Admin
    if (targetUser.isSuperAdmin && !req.user.isSuperAdmin) {
      return res.status(403).json({ success: false, message: "CRUD operations on the original admin are forbidden" });
    }

    const update = {};
    if (role) update.role = role;
    if (status) update.status = status;
    if (bannedUntil !== undefined) update.bannedUntil = bannedUntil;
    if (banReason !== undefined) update.banReason = banReason;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true }
    );

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    
    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Security: Deleting the original Super Admin is strictly forbidden
    if (targetUser.isSuperAdmin) {
      return res.status(403).json({ success: false, message: "Deleting the original Super Admin is forbidden" });
    }

    // Cascade delete everything associated with the user
    await Product.deleteMany({ seller: userId });
    await Review.deleteMany({ user: userId });
    
    // If NGO, delete their NGO profile
    const Ngo = require("../models/ngoModel");
    await Ngo.deleteMany({ user: userId });

    await User.findByIdAndDelete(userId);
    
    // Instant logout via Socket
    try {
      socketHelper.getIo().to(userId).emit("forceLogout");
    } catch (err) {
      console.error("Socket emit forceLogout failed:", err);
    }

    res.json({ success: true, message: "User and all associated data deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().populate("seller", "name email phone");
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPendingNGOs = async (req, res) => {
  try {
    const Ngo = require("../models/ngoModel");
    const ngos = await Ngo.find().populate("user", "name email status");
    res.json({ success: true, ngos });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.verifyNGO = async (req, res) => {
  try {
    const Ngo = require("../models/ngoModel");
    const { status } = req.body;
    
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const ngo = await Ngo.findByIdAndUpdate(
      req.params.id,
      { 
        verificationStatus: status,
        approvedBy: req.user._id,
        verifiedAt: Date.now()
      },
      { new: true }
    );

    if (!ngo) {
      return res.status(404).json({ success: false, message: "NGO profile not found" });
    }

    res.json({ success: true, ngo });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const productId = req.params.id;

    // Cascade delete reviews & wishlist items associated with this product
    const WishList = require("../models/wishListModel");
    await Review.deleteMany({ product: productId });
    await WishList.deleteMany({ "items.product": productId });

    await Product.findByIdAndDelete(productId);
    res.json({ success: true, message: "Product and associated reviews deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProductStatus = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );

    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name")
      .populate("product", "title");

    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Review removed" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};



// get report agr koi bhi Fraud sellers, Abusive chat behavior, Spam accounts mile
// can see complains - add complain feature in user side
// ...
exports.getReports = async (req, res) => {
  try {
    const Report = require("../models/reportModel");
    const reports = await Report.find()
      .populate("reporter", "name email")
      .populate("reportedUser", "name email role status")
      .sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.resolveReport = async (req, res) => {
  try {
    const Report = require("../models/reportModel");
    const { action } = req.body || {}; // 'resolve' or 'delete_user'
    
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    if (action === 'delete_user') {
      const User = require("../models/UserModel");
      const userId = report.reportedUser;
      
      // Cascade delete everything associated with the user
      await Product.deleteMany({ seller: userId });
      await Review.deleteMany({ user: userId });
      const Ngo = require("../models/ngoModel");
      await Ngo.deleteMany({ user: userId });

      await User.findByIdAndDelete(userId);
      
      // Instant logout via Socket
      try {
        socketHelper.getIo().to(userId).emit("forceLogout");
      } catch (err) {
        console.error("Socket emit forceLogout failed:", err);
      }

      // Delete all reports for this user
      await Report.deleteMany({ reportedUser: userId });
    } else {
      report.status = "resolved";
      await report.save();
    }

    res.json({ success: true, message: action === 'delete_user' ? "User deleted and report resolved" : "Report resolved" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getNgoDonations = async (req, res) => {
  try {
    const Ngo = require("../models/ngoModel");
    const Product = require("../models/productModel");
    
    const ngo = await Ngo.findById(req.params.id);
    if (!ngo) {
      return res.status(404).json({ success: false, message: "NGO profile not found" });
    }
    
    const donations = await Product.find({
      designatedNgo: ngo.user,
      listingType: "donate",
    }).populate("seller", "name email phone");
    
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPremiumRequests = async (req, res) => {
  try {
    const products = await Product.find({ isPremium: true, premiumStatus: "pending" })
      .populate("seller", "name email phone status role createdAt address location avatar");
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.verifyPremiumAd = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected", "expired", "none"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const isApproved = status === "approved";
    const updateData = {
      premiumStatus: status,
      isFeatured: isApproved,
    };

    if (status === "expired" || status === "none") {
      updateData.isPremium = false;
      updateData.premiumStatus = "none";
      updateData.isFeatured = false;
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ success: false, message: "Listing not found" });
    }

    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.broadcastMessage = async (req, res) => {
  try {
    const { target, specificUserId, title, message, priority } = req.body;

    if (!target || !title || !message) {
      return res.status(400).json({ success: false, message: "Required fields missing" });
    }

    const Notification = require("../models/notificationModel");
    let recipients = [];

    if (target === "specific") {
      if (!specificUserId) {
        return res.status(400).json({ success: false, message: "Specific user/NGO is required" });
      }
      const user = await User.findById(specificUserId);
      if (!user) {
        return res.status(404).json({ success: false, message: "User/NGO not found" });
      }
      recipients = [user];
    } else if (target === "users") {
      recipients = await User.find({ role: "user" });
    } else if (target === "ngos") {
      recipients = await User.find({ role: "ngo" });
    } else if (target === "all") {
      recipients = await User.find({ role: { $in: ["user", "ngo"] } });
    } else {
      return res.status(400).json({ success: false, message: "Invalid target option" });
    }

    if (recipients.length === 0) {
      return res.status(200).json({ success: true, message: "No active users matched this broadcast target" });
    }

    // Create notifications in database and emit real-time WebSocket event
    const notificationPromises = recipients.map(async (user) => {
      const notif = await Notification.create({
        recipient: user._id,
        title: title.trim(),
        message: message.trim(),
        type: "SYSTEM_ALERT",
        priority: priority || "medium",
      });

      // Emit socket notification if user is online
      try {
        const io = socketHelper.getIo();
        io.to(user._id.toString()).emit("notification", notif);
      } catch (err) {
        // Socket helper might not be initialized or user is offline
      }
      return notif;
    });

    await Promise.all(notificationPromises);

    res.status(200).json({ 
      success: true, 
      message: `Successfully broadcasted message to ${recipients.length} matching recipient(s).` 
    });
  } catch (err) {
    console.error("Broadcast error:", err);
    res.status(500).json({ success: false, message: "Failed to dispatch broadcast: " + err.message });
  }
};

exports.getInsights = async (req, res) => {
  try {
    const WishList = require("../models/wishListModel");

    let dateFilter = {};
    if (req.query.startDate && req.query.endDate) {
      dateFilter.createdAt = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    } else if (req.query.startDate) {
      dateFilter.createdAt = {
        $gte: new Date(req.query.startDate)
      };
    } else if (req.query.endDate) {
      dateFilter.createdAt = {
        $lte: new Date(req.query.endDate)
      };
    }

    // 1. Registered Users & NGOs Count
    const userRegistrations = await User.countDocuments({
      role: "user",
      ...dateFilter
    });
    const ngoRegistrations = await User.countDocuments({
      role: "ngo",
      ...dateFilter
    });

    // 2. Listed Products Count
    const sellListed = await Product.countDocuments({
      listingType: "sell",
      ...dateFilter
    });
    const donateListed = await Product.countDocuments({
      listingType: "donate",
      ...dateFilter
    });

    // 3. Product Leaderboards
    // A. Greatest Views
    const topViewedProducts = await Product.find(dateFilter)
      .sort({ views: -1 })
      .limit(5)
      .populate("seller", "name email avatar");

    // B. Greatest Reviews
    const topReviewedProducts = await Review.aggregate([
      { $match: dateFilter },
      { $group: { _id: "$product", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "productDetails"
        }
      },
      { $unwind: "$productDetails" },
      {
        $lookup: {
          from: "users",
          localField: "productDetails.seller",
          foreignField: "_id",
          as: "sellerDetails"
        }
      },
      { $unwind: { path: "$sellerDetails", preserveNullAndEmptyArrays: true } }
    ]);

    // C. Greatest Wishlists
    const topWishlistedProducts = await WishList.aggregate([
      { $match: dateFilter },
      { $group: { _id: "$items.product", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "productDetails"
        }
      },
      { $unwind: "$productDetails" },
      {
        $lookup: {
          from: "users",
          localField: "productDetails.seller",
          foreignField: "_id",
          as: "sellerDetails"
        }
      },
      { $unwind: { path: "$sellerDetails", preserveNullAndEmptyArrays: true } }
    ]);

    // 4. User Leaderboards
    // A. Most listings posted
    const topUsersByProducts = await Product.aggregate([
      { $match: dateFilter },
      { $group: { _id: "$seller", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      { $unwind: "$userDetails" }
    ]);

    // B. Most reviews received (Sellers whose products received most reviews)
    const topUsersByReviews = await Review.aggregate([
      { $match: dateFilter },
      {
        $lookup: {
          from: "products",
          localField: "product",
          foreignField: "_id",
          as: "productDetails"
        }
      },
      { $unwind: "$productDetails" },
      { $group: { _id: "$productDetails.seller", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      { $unwind: "$userDetails" }
    ]);

    // C. Most views received (Sellers whose products accumulated most views)
    const topUsersByViews = await Product.aggregate([
      { $match: dateFilter },
      { $group: { _id: "$seller", count: { $sum: "$views" } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      { $unwind: "$userDetails" }
    ]);

    // D. Most wishlists received (Sellers whose products were wishlisted most times)
    const topUsersByWishlists = await WishList.aggregate([
      { $match: dateFilter },
      {
        $lookup: {
          from: "products",
          localField: "items.product",
          foreignField: "_id",
          as: "productDetails"
        }
      },
      { $unwind: "$productDetails" },
      { $group: { _id: "$productDetails.seller", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      { $unwind: "$userDetails" }
    ]);

    // E. Most items donated
    const topDonors = await Product.aggregate([
      { $match: { listingType: "donate", ...dateFilter } },
      { $group: { _id: "$seller", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      { $unwind: "$userDetails" }
    ]);

    // 5. NGO Activity (Top pickups)
    const topNgosByPickups = await Product.aggregate([
      {
        $match: {
          listingType: "donate",
          status: "sold",
          designatedNgo: { $exists: true, $ne: null },
          ...dateFilter
        }
      },
      { $group: { _id: "$designatedNgo", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "ngoDetails"
        }
      },
      { $unwind: "$ngoDetails" }
    ]);

    // 6. Eco-Impact Estimations (Carbon footprint offsets)
    const soldProducts = await Product.aggregate([
      { $match: { status: "sold", ...dateFilter } },
      { $group: { _id: "$mainCategory", count: { $sum: 1 } } }
    ]);

    let totalCo2Saved = 0;
    let totalLandfillDiverted = 0;
    let totalWaterSaved = 0;

    soldProducts.forEach(group => {
      const cat = (group._id || "").toLowerCase();
      const count = group.count || 0;

      if (cat.includes("electronic") || cat.includes("mobile")) {
        totalCo2Saved += count * 200;
        totalLandfillDiverted += count * 3;
      } else if (cat.includes("furniture")) {
        totalCo2Saved += count * 90;
        totalLandfillDiverted += count * 25;
      } else if (cat.includes("cloth") || cat.includes("fashion") || cat.includes("wear")) {
        totalCo2Saved += count * 15;
        totalLandfillDiverted += count * 1;
        totalWaterSaved += count * 2700;
      } else if (cat.includes("book")) {
        totalCo2Saved += count * 3;
        totalLandfillDiverted += count * 0.5;
      } else {
        totalCo2Saved += count * 10;
        totalLandfillDiverted += count * 2;
      }
    });

    const activeOnlineUsers = socketHelper.getOnlineUserCount ? socketHelper.getOnlineUserCount() : 0;
    const activeCounts = socketHelper.getOnlineCounts ? socketHelper.getOnlineCounts() : { users: 0, ngos: 0 };

    res.json({
      success: true,
      insights: {
        activeOnlineUsers,
        activeCounts,
        registrations: {
          users: userRegistrations,
          ngos: ngoRegistrations
        },
        listings: {
          sell: sellListed,
          donate: donateListed
        },
        ecoImpact: {
          co2Saved: totalCo2Saved,
          landfillDiverted: totalLandfillDiverted,
          waterSaved: totalWaterSaved
        },
        productLeaderboards: {
          views: topViewedProducts,
          reviews: topReviewedProducts,
          wishlists: topWishlistedProducts
        },
        userLeaderboards: {
          posters: topUsersByProducts,
          reviewed: topUsersByReviews,
          viewed: topUsersByViews,
          wishlisted: topUsersByWishlists,
          donors: topDonors
        },
        ngoLeaderboard: topNgosByPickups
      }
    });
  } catch (err) {
    console.error("Insights API error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await User.find({ role: "admin" }).select("-password");
    res.json({ success: true, admins });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addAdmin = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Required fields missing" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const newAdmin = await User.create({
      name,
      email,
      password,
      phone: phone || "",
      role: "admin",
      isSuperAdmin: false,
      isVerified: true
    });

    res.status(201).json({
      success: true,
      message: "Admin created successfully",
      admin: {
        id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        phone: newAdmin.phone,
        role: newAdmin.role,
        isSuperAdmin: newAdmin.isSuperAdmin
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateAdminCredentials = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const targetId = req.params.id;

    const targetUser = await User.findById(targetId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: "Admin not found" });
    }

    // Security: Non-SuperAdmin cannot perform CRUD operations on the Super Admin
    if (targetUser.isSuperAdmin && !req.user.isSuperAdmin) {
      return res.status(403).json({ success: false, message: "CRUD operations on the original admin are forbidden" });
    }

    // If email is changing, verify it is unique
    if (email && email.toLowerCase() !== targetUser.email.toLowerCase()) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ success: false, message: "Email already in use" });
      }
      targetUser.email = email;
    }

    if (name) targetUser.name = name;
    if (phone !== undefined) targetUser.phone = phone;
    if (password) targetUser.password = password; // pre-save hook will hash it

    await targetUser.save();

    res.json({
      success: true,
      message: "Admin credentials updated successfully",
      admin: {
        id: targetUser._id,
        name: targetUser.name,
        email: targetUser.email,
        phone: targetUser.phone,
        role: targetUser.role,
        isSuperAdmin: targetUser.isSuperAdmin
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};