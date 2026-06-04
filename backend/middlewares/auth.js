const jwt = require("jsonwebtoken");
const User = require("../models/UserModel");

exports.isAuthenticated = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }
    const token = authHeader.split(" ")[1];
    console.log(token);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    console.log("runings",user);

    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    const isProfileRoute = req.originalUrl && req.originalUrl.includes("/profile");
    if (!isProfileRoute) {
      if (user.status === "blocked") {
        return res.status(403).json({ success: false, message: "Your account has been blocked." });
      }

      if (user.bannedUntil && user.bannedUntil > Date.now()) {
        return res.status(403).json({ success: false, message: "Your account is temporarily banned." });
      }
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};

exports.isOptionalAuthenticated = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next();
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user) {
      req.user = user;
    }
    next();
  } catch (error) {
    next();
  }
};