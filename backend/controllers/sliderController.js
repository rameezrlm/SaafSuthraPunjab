const Slider = require("../models/sliderModel");
const cloudinary = require("../utils/cloudinary");

// Get All Sliders - ADMIN
exports.getAllSlidersAdmin = async (req, res) => {
  try {
    const type = req.query.type;
    let query = {};
    
    if (type) {
      if (type === "home") {
        query.$or = [{ type: "home" }, { type: { $exists: false } }];
      } else {
        query.type = type;
      }
    }

    const sliders = await Slider.find(query);
    res.status(200).json({
      success: true,
      sliders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create Slider - ADMIN
exports.createSlider = async (req, res) => {
  try {
    const { title, subtitle, image, type } = req.body;

    if (!image) {
      return res.status(400).json({ success: false, message: "Please upload an image" });
    }

    const result = await cloudinary.uploader.upload(image, {
      folder: "relife/sliders",
    });

    const slider = await Slider.create({
      title,
      subtitle,
      image: {
        public_id: result.public_id,
        url: result.secure_url,
      },
      type: type || "home",
    });

    res.status(201).json({
      success: true,
      slider,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Sliders by Type - PUBLIC
exports.getSliders = async (req, res) => {
  try {
    const type = req.query.type || "home";
    const query = { active: true };
    
    if (type === "home") {
      query.$or = [{ type: "home" }, { type: { $exists: false } }];
    } else {
      query.type = type;
    }

    const sliders = await Slider.find(query);
    res.status(200).json({
      success: true,
      sliders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Slider - ADMIN
exports.deleteSlider = async (req, res) => {
  try {
    const slider = await Slider.findById(req.params.id);

    if (!slider) {
      return res.status(404).json({ success: false, message: "Slider not found" });
    }

    // Delete image from cloudinary
    await cloudinary.uploader.destroy(slider.image.public_id);

    await slider.deleteOne();

    res.status(200).json({
      success: true,
      message: "Slider deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Slider Status - ADMIN
exports.updateSliderStatus = async (req, res) => {
  try {
    const slider = await Slider.findById(req.params.id);

    if (!slider) {
      return res.status(404).json({ success: false, message: "Slider not found" });
    }

    slider.active = req.body.active;
    await slider.save();

    res.status(200).json({
      success: true,
      slider,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
