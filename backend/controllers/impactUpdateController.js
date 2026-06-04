const ImpactUpdate = require("../models/impactUpdateModel");
const Product = require("../models/productModel");
const Ngo = require("../models/ngoModel");
const Notification = require("../models/notificationModel");
const cloudinary = require("../utils/cloudinary");

// Helper: get NGO name for the logged-in user
async function getNgoName(userId) {
  const ngo = await Ngo.findOne({ user: userId, verificationStatus: "approved" });
  return ngo ? ngo.organizationName : null;
}

// POST /impact-updates — NGO creates a new impact update / success story
exports.createUpdate = async (req, res) => {
  try {
    const ngoName = await getNgoName(req.user.id);
    if (!ngoName) {
      return res.status(403).json({
        success: false,
        message: "Only approved NGOs can post success stories.",
      });
    }

    const { title, description, imageUrl, donationId } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required.",
      });
    }

    let finalImageUrl = imageUrl || "";

    if (imageUrl && imageUrl.startsWith('data:image')) {
      try {
        const result = await cloudinary.uploader.upload(imageUrl, {
          folder: "relife/impact",
        });
        finalImageUrl = result.secure_url;
      } catch (err) {
        console.error("Cloudinary upload failed for success story:", err);
        return res.status(500).json({
          success: false,
          message: "Failed to upload image to Cloudinary",
        });
      }
    }

    const update = await ImpactUpdate.create({
      ngo: req.user.id,
      ngoName,
      title,
      description,
      imageUrl: finalImageUrl,
      donation: donationId || null,
    });

    // Send notification to donor if donation was linked
    if (donationId) {
      const product = await Product.findById(donationId);
      if (product && product.seller) {
        await Notification.create({
          recipient: product.seller,
          title: "See how your donation made a difference!",
          message: `${ngoName} shared a success story using your donated item: "${product.title}".`,
          type: "IMPACT_UPDATE",
          relatedId: product._id,
          relatedModel: "Product",
          priority: "high",
        });

        // Trigger socket notification if active
        try {
          const socketHelper = require("../utils/socket");
          const io = socketHelper.getIo();
          io.to(product.seller.toString()).emit("notification", {
            title: "See how your donation made a difference!",
            message: `${ngoName} shared a success story using your donated item: "${product.title}".`,
          });
        } catch (socketErr) {
          console.log("Socket emit skipped for notification:", socketErr.message);
        }
      }
    }

    res.status(201).json({ success: true, update });
  } catch (error) {
    console.error("Create Impact Update Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET /impact-updates/me — NGO fetches their own updates
exports.getMyUpdates = async (req, res) => {
  try {
    const updates = await ImpactUpdate.find({ ngo: req.user.id })
      .populate("donation", "title images listingType")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, updates });
  } catch (error) {
    console.error("Get My Impact Updates Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET /impact-updates/my-donations — NGO fetches all donations designated to them
exports.getMyReceivedDonations = async (req, res) => {
  try {
    const donations = await Product.find({
      designatedNgo: req.user.id,
      listingType: "donate",
    })
      .select("title images status createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, donations });
  } catch (error) {
    console.error("Get My Received Donations Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET /impact-updates/public — Public: fetches all success stories
exports.getPublicUpdates = async (req, res) => {
  try {
    const updates = await ImpactUpdate.find()
      .populate("donation", "title images listingType")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, updates });
  } catch (error) {
    console.error("Get Public Impact Updates Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// DELETE /impact-updates/:id — NGO deletes an update
exports.deleteUpdate = async (req, res) => {
  try {
    const update = await ImpactUpdate.findById(req.params.id);
    if (!update) {
      return res.status(404).json({ success: false, message: "Success story not found" });
    }
    if (update.ngo.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    await update.deleteOne();
    res.status(200).json({ success: true, message: "Success story deleted successfully" });
  } catch (error) {
    console.error("Delete Impact Update Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
