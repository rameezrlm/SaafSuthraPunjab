const UrgentRequest = require("../models/urgentRequestModel");
const Ngo = require("../models/ngoModel");

// Helper: get NGO name for the logged-in user
async function getNgoName(userId) {
  const ngo = await Ngo.findOne({ user: userId, verificationStatus: "approved" });
  return ngo ? ngo.organizationName : null;
}

// POST /urgent-requests — NGO creates a new urgent request
exports.createRequest = async (req, res) => {
  try {
    const ngoName = await getNgoName(req.user.id);
    if (!ngoName) {
      return res.status(403).json({
        success: false,
        message: "Only approved NGOs can create urgent requests.",
      });
    }

    const { title, description, category, quantity, urgency, expiresAt } = req.body;

    if (!title || !description || !quantity) {
      return res.status(400).json({ success: false, message: "title, description, and quantity are required." });
    }

    const request = await UrgentRequest.create({
      ngo: req.user.id,
      ngoName,
      title,
      description,
      category: category || "General",
      quantity: Number(quantity),
      urgency: urgency || "high",
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    });

    res.status(201).json({ success: true, request });
  } catch (error) {
    console.error("Create Urgent Request Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET /urgent-requests/me — NGO fetches their own requests
exports.getMyRequests = async (req, res) => {
  try {
    const requests = await UrgentRequest.find({ ngo: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// PATCH /urgent-requests/:id — NGO updates a request
exports.updateRequest = async (req, res) => {
  try {
    const request = await UrgentRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found" });
    if (request.ngo.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const allowed = ["title", "description", "category", "quantity", "urgency", "status", "expiresAt", "quantityFulfilled"];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) request[key] = req.body[key];
    });

    await request.save();
    res.status(200).json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// DELETE /urgent-requests/:id — NGO deletes a request
exports.deleteRequest = async (req, res) => {
  try {
    const request = await UrgentRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found" });
    if (request.ngo.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }
    await request.deleteOne();
    res.status(200).json({ success: true, message: "Request deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET /urgent-requests/public — Public: all open requests for homepage
exports.getPublicRequests = async (req, res) => {
  try {
    const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const now = new Date();
    // Set to start of today in local time to ensure requests remain active throughout their expiration day
    now.setHours(0, 0, 0, 0);

    const requests = await UrgentRequest.find({
      status: "open",
      $or: [{ expiresAt: null }, { expiresAt: { $gte: now } }],
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    // Sort by urgency level then recency
    requests.sort((a, b) => (urgencyOrder[a.urgency] ?? 4) - (urgencyOrder[b.urgency] ?? 4));

    res.status(200).json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
