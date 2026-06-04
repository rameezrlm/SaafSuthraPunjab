const express = require('express');
const router = express.Router();
const { deviceAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const cloudinary = require('../config/cloudinary');
const socketService = require('../services/socket');

// Models
const SensorReading = require('../models/SensorReading');
const BinSections = require('../models/BinSections');
const WastePrediction = require('../models/WastePrediction');
const DustbinImage = require('../models/DustbinImage');
const Alert = require('../models/Alert');
const DeviceLog = require('../models/DeviceLog');
const GPSLog = require('../models/GPSLog');

// Helper to upload Multer buffer to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'relife_smart_dustbins' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

/**
 * @route   POST /api/device/upload-reading
 * @desc    Upload sensor readings (supports single reading or array for offline queue handling)
 * @access  Device (API Key)
 */
router.post('/upload-reading', deviceAuth, async (req, res) => {
  try {
    const { reading, readings, latitude, longitude } = req.body;
    
    // Normalize to an array of readings
    let readingsArray = [];
    if (readings && Array.isArray(readings)) {
      readingsArray = readings;
    } else if (reading) {
      readingsArray = [reading];
    }

    if (readingsArray.length === 0 && !latitude && !longitude) {
      return res.status(400).json({ success: false, message: 'No readings or location logs provided.' });
    }

    const savedReadings = [];
    
    // Get or initialize BinSections for this dustbin
    let binSections = await BinSections.findOne({ dustbinId: req.dustbin._id });
    if (!binSections) {
      binSections = new BinSections({
        dustbinId: req.dustbin._id,
        sections: [
          { type: 'paper', fillLevel: 0, threshold: 80, lastUpdated: new Date() },
          { type: 'plastic', fillLevel: 0, threshold: 80, lastUpdated: new Date() },
          { type: 'metal', fillLevel: 0, threshold: 80, lastUpdated: new Date() },
          { type: 'others', fillLevel: 0, threshold: 80, lastUpdated: new Date() },
        ],
      });
    }

    // Process sensor readings
    for (const r of readingsArray) {
      const sensorReading = new SensorReading({
        dustbinId: req.dustbin._id,
        sensorType: r.sensorType,
        value: r.value,
        section: r.section || 'general',
        timestamp: r.timestamp ? new Date(r.timestamp) : new Date(),
      });
      const saved = await sensorReading.save();
      savedReadings.push(saved);

      // Update fillLevel if this is a fill level or ultrasonic sensor
      if (['fillLevel', 'ultrasonic'].includes(r.sensorType) && ['paper', 'plastic', 'metal', 'others'].includes(r.section)) {
        const secIndex = binSections.sections.findIndex((s) => s.type === r.section);
        if (secIndex !== -1) {
          binSections.sections[secIndex].fillLevel = r.value;
          binSections.sections[secIndex].lastUpdated = r.timestamp ? new Date(r.timestamp) : new Date();

          // Threshold Check
          const threshold = binSections.sections[secIndex].threshold;
          if (r.value >= threshold) {
            // Trigger FULL_BIN alert if not already active
            const activeAlert = await Alert.findOne({
              dustbinId: req.dustbin._id,
              type: 'FULL_BIN',
              section: r.section,
              status: 'active',
            });

            if (!activeAlert) {
              const newAlert = new Alert({
                dustbinId: req.dustbin._id,
                type: 'FULL_BIN',
                section: r.section,
                message: `Alert! The ${r.section} section of ${req.dustbin.name} (${req.dustbin.binId}) has reached ${r.value}% fill level.`,
                status: 'active',
              });
              await newAlert.save();
              socketService.emitAlert(newAlert);
            }
          } else {
            // Auto-resolve FULL_BIN alert if fillLevel falls below threshold
            const activeAlert = await Alert.findOne({
              dustbinId: req.dustbin._id,
              type: 'FULL_BIN',
              section: r.section,
              status: 'active',
            });

            if (activeAlert) {
              activeAlert.status = 'resolved';
              activeAlert.resolvedAt = new Date();
              await activeAlert.save();
              
              // Broadcast the updated resolved alert
              socketService.emitAlert(activeAlert);
            }
          }
        }
      }
    }

    await binSections.save();

    // Process GPS tracking if provided
    let savedGps = null;
    if (latitude !== undefined && longitude !== undefined) {
      // Update main dustbin location
      req.dustbin.location.latitude = latitude;
      req.dustbin.location.longitude = longitude;
      await req.dustbin.save();

      // Log GPS history
      const gpsLog = new GPSLog({
        dustbinId: req.dustbin._id,
        latitude,
        longitude,
        timestamp: new Date(),
      });
      savedGps = await gpsLog.save();
    }

    // Broadcast the update
    socketService.emitDustbinUpdate(req.dustbin.binId, {
      status: req.dustbin.status,
      lastHeartbeat: req.dustbin.lastHeartbeat,
      sections: binSections.sections,
      location: req.dustbin.location,
    });

    res.status(200).json({
      success: true,
      message: 'Readings uploaded and processed successfully.',
      readingsCount: savedReadings.length,
      sections: binSections.sections,
      gps: savedGps,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error processing readings.', error: error.message });
  }
});

/**
 * @route   POST /api/device/upload-image
 * @desc    Upload image to Cloudinary and record reference
 * @access  Device (API Key)
 */
router.post('/upload-image', deviceAuth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file uploaded.' });
    }

    const { section } = req.body;

    // Upload buffer to Cloudinary
    const cloudinaryResult = await uploadToCloudinary(req.file.buffer);

    // Save metadata
    const dustbinImage = new DustbinImage({
      dustbinId: req.dustbin._id,
      cloudinaryPublicId: cloudinaryResult.public_id,
      imageUrl: cloudinaryResult.secure_url,
      section: section || 'general',
    });

    await dustbinImage.save();

    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully to Cloudinary.',
      imageUrl: cloudinaryResult.secure_url,
      publicId: cloudinaryResult.public_id,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error uploading image.', error: error.message });
  }
});

/**
 * @route   POST /api/device/upload-prediction
 * @desc    Record AI classification prediction result
 * @access  Device (API Key)
 */
router.post('/upload-prediction', deviceAuth, async (req, res) => {
  try {
    const { predictedClass, confidence, imageUrl } = req.body;

    if (!predictedClass || confidence === undefined || !imageUrl) {
      return res.status(400).json({ success: false, message: 'predictedClass, confidence, and imageUrl are required.' });
    }

    const wastePrediction = new WastePrediction({
      dustbinId: req.dustbin._id,
      predictedClass,
      confidence,
      imageUrl,
    });

    const savedPrediction = await wastePrediction.save();

    // Populate dustbin info for the socket event
    const populatedPrediction = await savedPrediction.populate('dustbinId', 'binId name');

    // Broadcast the prediction
    socketService.emitPrediction(populatedPrediction);

    res.status(200).json({
      success: true,
      message: 'Waste prediction logged successfully.',
      prediction: savedPrediction,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error logging prediction.', error: error.message });
  }
});

/**
 * @route   POST /api/device/heartbeat
 * @desc    Receive simple heartbeat pin alive indication
 * @access  Device (API Key)
 */
router.post('/heartbeat', deviceAuth, async (req, res) => {
  try {
    // Note: deviceAuth middleware automatically updates lastHeartbeat and status to 'active'
    
    // Broadcast the heartbeat update
    socketService.emitDustbinUpdate(req.dustbin.binId, {
      status: req.dustbin.status,
      lastHeartbeat: req.dustbin.lastHeartbeat,
    });

    res.status(200).json({
      success: true,
      message: 'Heartbeat acknowledged.',
      lastHeartbeat: req.dustbin.lastHeartbeat,
      status: req.dustbin.status,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error responding to heartbeat.', error: error.message });
  }
});

/**
 * @route   POST /api/device/log
 * @desc    Receive hardware and system logs
 * @access  Device (API Key)
 */
router.post('/log', deviceAuth, async (req, res) => {
  try {
    const { logLevel, message } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'Log message is required.' });
    }

    const deviceLog = new DeviceLog({
      dustbinId: req.dustbin._id,
      logLevel: logLevel || 'info',
      message,
    });

    await deviceLog.save();

    res.status(200).json({
      success: true,
      message: 'Device log saved.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error logging hardware status.', error: error.message });
  }
});

module.exports = router;
