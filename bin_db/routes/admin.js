const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { adminAuth } = require('../middleware/auth');

// Models
const User = require('../models/User');
const SmartDustbin = require('../models/SmartDustbin');
const BinSections = require('../models/BinSections');
const Alert = require('../models/Alert');
const SensorReading = require('../models/SensorReading');
const WastePrediction = require('../models/WastePrediction');
const DeviceLog = require('../models/DeviceLog');
const GPSLog = require('../models/GPSLog');
const DustbinImage = require('../models/DustbinImage');

// Generate JWT token helper
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'rameez', {
    expiresIn: '7d',
  });
};

/**
 * @route   POST /api/admin/auth/register
 * @desc    Register a new admin user
 * @access  Public
 */
router.post('/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Admin user with this email or username already exists.' });
    }

    const admin = new User({
      username,
      email,
      password,
      role: 'admin',
    });

    await admin.save();

    res.status(201).json({
      success: true,
      message: 'Admin account registered successfully.',
      token: generateToken(admin._id),
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error during registration.', error: error.message });
  }
});

/**
 * @route   POST /api/admin/auth/login
 * @desc    Authenticate admin and get token
 * @access  Public
 */
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const admin = await User.findOne({ email });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token: generateToken(admin._id),
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error during login.', error: error.message });
  }
});

/**
 * @route   POST /api/admin/dustbins
 * @desc    Register a new smart dustbin (generates an API key)
 * @access  Admin JWT
 */
router.post('/dustbins', adminAuth, async (req, res) => {
  try {
    const { binId, name, latitude, longitude, address, paperThreshold, plasticThreshold, metalThreshold, othersThreshold } = req.body;

    if (!binId || !name || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ success: false, message: 'binId, name, latitude, and longitude are required.' });
    }

    const exists = await SmartDustbin.findOne({ binId });
    if (exists) {
      return res.status(400).json({ success: false, message: `Dustbin with ID ${binId} already exists.` });
    }

    // Generate unique API Key for the device
    const apiKey = `relife_bin_${crypto.randomBytes(24).toString('hex')}`;

    const newBin = new SmartDustbin({
      binId,
      name,
      location: {
        latitude,
        longitude,
        address: address || '',
      },
      apiKey,
      status: 'active',
      lastHeartbeat: new Date(),
    });

    await newBin.save();

    // Initialize sections fill levels
    const newSections = new BinSections({
      dustbinId: newBin._id,
      sections: [
        { type: 'paper', fillLevel: 0, threshold: paperThreshold || 80, lastUpdated: new Date() },
        { type: 'plastic', fillLevel: 0, threshold: plasticThreshold || 80, lastUpdated: new Date() },
        { type: 'metal', fillLevel: 0, threshold: metalThreshold || 80, lastUpdated: new Date() },
        { type: 'others', fillLevel: 0, threshold: othersThreshold || 80, lastUpdated: new Date() },
      ],
    });

    await newSections.save();

    res.status(201).json({
      success: true,
      message: 'Smart Dustbin registered successfully.',
      dustbin: {
        id: newBin._id,
        binId: newBin.binId,
        name: newBin.name,
        location: newBin.location,
        status: newBin.status,
        apiKey: newBin.apiKey, // This is returned ONLY once during registration so the installer can flash it onto the Raspberry Pi / ESP32.
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error registering dustbin.', error: error.message });
  }
});

/**
 * @route   GET /api/admin/dustbins
 * @desc    Get all smart dustbins
 * @access  Admin JWT
 */
router.get('/dustbins', adminAuth, async (req, res) => {
  try {
    const dustbins = await SmartDustbin.find().select('-apiKey');
    res.status(200).json({ success: true, count: dustbins.length, dustbins });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching dustbins.', error: error.message });
  }
});

/**
 * @route   GET /api/admin/dustbins/:id
 * @desc    Get details and logs for a specific dustbin
 * @access  Admin JWT
 */
router.get('/dustbins/:id', adminAuth, async (req, res) => {
  try {
    const bin = await SmartDustbin.findById(req.params.id).select('-apiKey');
    if (!bin) {
      return res.status(404).json({ success: false, message: 'Smart Dustbin not found.' });
    }

    const sections = await BinSections.findOne({ dustbinId: bin._id });
    
    // Get recent 10 records for history
    const readings = await SensorReading.find({ dustbinId: bin._id }).sort({ timestamp: -1 }).limit(10);
    const predictions = await WastePrediction.find({ dustbinId: bin._id }).sort({ timestamp: -1 }).limit(10);
    const logs = await DeviceLog.find({ dustbinId: bin._id }).sort({ timestamp: -1 }).limit(10);
    const alerts = await Alert.find({ dustbinId: bin._id }).sort({ createdAt: -1 }).limit(10);

    res.status(200).json({
      success: true,
      dustbin: bin,
      sections: sections ? sections.sections : [],
      recentReadings: readings,
      recentPredictions: predictions,
      recentLogs: logs,
      recentAlerts: alerts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error retrieving dustbin details.', error: error.message });
  }
});

/**
 * @route   GET /api/admin/alerts
 * @desc    Get system alerts
 * @access  Admin JWT
 */
router.get('/alerts', adminAuth, async (req, res) => {
  try {
    const { status } = req.query; // 'active' or 'resolved'
    const filter = {};
    if (status) {
      filter.status = status;
    }

    const alerts = await Alert.find(filter).populate('dustbinId', 'binId name location').sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: alerts.length, alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching alerts.', error: error.message });
  }
});

/**
 * @route   PUT /api/admin/alerts/:alertId/resolve
 * @desc    Manually mark an alert as resolved
 * @access  Admin JWT
 */
router.put('/alerts/:alertId/resolve', adminAuth, async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.alertId);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'Alert not found.' });
    }

    if (alert.status === 'resolved') {
      return res.status(400).json({ success: false, message: 'Alert is already resolved.' });
    }

    alert.status = 'resolved';
    alert.resolvedAt = new Date();
    await alert.save();

    // Emit live alert update (marked resolved)
    const { emitAlert } = require('../services/socket');
    emitAlert(alert);

    res.status(200).json({ success: true, message: 'Alert marked as resolved.', alert });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error resolving alert.', error: error.message });
  }
});

/**
 * @route   GET /api/admin/live-status
 * @desc    Get live view status of all smart dustbins (for dashboards)
 * @access  Admin JWT
 */
router.get('/live-status', adminAuth, async (req, res) => {
  try {
    const dustbins = await SmartDustbin.find().lean();
    const liveStatus = [];

    for (const bin of dustbins) {
      delete bin.apiKey;
      const binSec = await BinSections.findOne({ dustbinId: bin._id }).lean();
      const activeAlerts = await Alert.find({ dustbinId: bin._id, status: 'active' }).lean();
      
      liveStatus.push({
        ...bin,
        sections: binSec ? binSec.sections : [],
        activeAlerts,
      });
    }

    res.status(200).json({ success: true, count: liveStatus.length, data: liveStatus });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching live status.', error: error.message });
  }
});

/**
 * @route   DELETE /api/admin/clear-all-data
 * @desc    Wipe all data from all collections (irreversible!)
 * @access  Admin JWT
 */
router.delete('/clear-all-data', adminAuth, async (req, res) => {
  try {
    await Promise.all([
      SmartDustbin.deleteMany({}),
      BinSections.deleteMany({}),
      SensorReading.deleteMany({}),
      WastePrediction.deleteMany({}),
      DustbinImage.deleteMany({}),
      GPSLog.deleteMany({}),
      Alert.deleteMany({}),
      DeviceLog.deleteMany({}),
    ]);

    // Broadcast a full reset event via Socket.IO
    const socketService = require('../services/socket');
    socketService.getIO().emit('database:cleared', { timestamp: new Date() });

    res.status(200).json({
      success: true,
      message: 'All database collections cleared successfully. Admin accounts preserved.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error clearing database.', error: error.message });
  }
});

module.exports = router;
