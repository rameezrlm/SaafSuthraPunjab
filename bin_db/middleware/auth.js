const jwt = require('jsonwebtoken');
const User = require('../models/User');
const SmartDustbin = require('../models/SmartDustbin');

// Admin Auth Middleware (JWT)
const adminAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authorization token required. Please authenticate as Admin.' });
    }

    const token = authHeader.replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'rameez');
    const user = await User.findOne({ _id: decoded.id, role: 'admin' });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials or unauthorized role.' });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Failed to authenticate admin token.', error: error.message });
  }
};

// Device Auth Middleware (API Key)
const deviceAuth = async (req, res, next) => {
  try {
    const apiKey = req.header('x-device-api-key');
    if (!apiKey) {
      return res.status(401).json({ success: false, message: 'Device API Key (x-device-api-key) is required.' });
    }

    const dustbin = await SmartDustbin.findOne({ apiKey });
    if (!dustbin) {
      return res.status(401).json({ success: false, message: 'Invalid Device API Key.' });
    }

    // Since the device is sending requests, it's active! Let's update its status and heartbeat.
    dustbin.lastHeartbeat = new Date();
    dustbin.status = 'active';
    await dustbin.save();

    req.dustbin = dustbin;
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error authenticating device.', error: error.message });
  }
};

module.exports = { adminAuth, deviceAuth };
