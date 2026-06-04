const VolunteerOpportunity = require("../models/volunteerOpportunityModel");
const Ngo = require("../models/ngoModel");

// Helper: get NGO name for the logged-in user
async function getNgoName(userId) {
  const ngo = await Ngo.findOne({ user: userId, verificationStatus: "approved" });
  return ngo ? ngo.organizationName : null;
}

// POST /volunteer-opportunities — NGO creates a new volunteer opportunity
exports.createOpportunity = async (req, res) => {
  try {
    const ngoName = await getNgoName(req.user.id);
    if (!ngoName) {
      return res.status(403).json({
        success: false,
        message: "Only approved NGOs can post volunteer opportunities.",
      });
    }

    const { title, description, location, date, category, volunteersNeeded } = req.body;

    if (!title || !description || !location || !date || !volunteersNeeded) {
      return res.status(400).json({
        success: false,
        message: "title, description, location, date, and volunteersNeeded are required.",
      });
    }

    const opportunity = await VolunteerOpportunity.create({
      ngo: req.user.id,
      ngoName,
      title,
      description,
      location,
      date: new Date(date),
      category: category || "other",
      volunteersNeeded: Number(volunteersNeeded),
      volunteers: [],
    });

    res.status(201).json({ success: true, opportunity });
  } catch (error) {
    console.error("Create Volunteer Opportunity Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET /volunteer-opportunities/me — NGO fetches their own volunteer opportunities with volunteer details populated
exports.getMyOpportunities = async (req, res) => {
  try {
    const opportunities = await VolunteerOpportunity.find({ ngo: req.user.id })
      .populate("volunteers", "name email phone avatar")
      .sort({ date: 1 });
    res.status(200).json({ success: true, opportunities });
  } catch (error) {
    console.error("Get My Volunteer Opportunities Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// PATCH /volunteer-opportunities/:id — NGO updates a volunteer opportunity
exports.updateOpportunity = async (req, res) => {
  try {
    const opportunity = await VolunteerOpportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: "Opportunity not found" });
    }
    if (opportunity.ngo.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const allowed = ["title", "description", "location", "date", "category", "volunteersNeeded", "status"];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) {
        if (key === "date") opportunity[key] = new Date(req.body[key]);
        else if (key === "volunteersNeeded") opportunity[key] = Number(req.body[key]);
        else opportunity[key] = req.body[key];
      }
    });

    await opportunity.save();
    res.status(200).json({ success: true, opportunity });
  } catch (error) {
    console.error("Update Volunteer Opportunity Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// DELETE /volunteer-opportunities/:id — NGO deletes an opportunity
exports.deleteOpportunity = async (req, res) => {
  try {
    const opportunity = await VolunteerOpportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: "Opportunity not found" });
    }
    if (opportunity.ngo.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    await opportunity.deleteOne();
    res.status(200).json({ success: true, message: "Opportunity deleted successfully" });
  } catch (error) {
    console.error("Delete Volunteer Opportunity Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET /volunteer-opportunities/public — Public: fetches all active open opportunities
exports.getPublicOpportunities = async (req, res) => {
  try {
    const now = new Date();
    // Return opportunities that are open and have an event date strictly in the future
    const opportunities = await VolunteerOpportunity.find({
      status: "open",
      date: { $gte: now },
    })
      .sort({ date: 1 })
      .lean();

    res.status(200).json({ success: true, opportunities });
  } catch (error) {
    console.error("Get Public Volunteer Opportunities Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// POST /volunteer-opportunities/:id/signup — User signs up for a volunteer opportunity
exports.signUpOpportunity = async (req, res) => {
  try {
    const opportunity = await VolunteerOpportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: "Opportunity not found" });
    }

    if (opportunity.status !== "open") {
      return res.status(400).json({ success: false, message: "This opportunity is no longer open." });
    }

    const userId = req.user.id;
    if (opportunity.volunteers.includes(userId)) {
      return res.status(400).json({ success: false, message: "You are already signed up for this opportunity." });
    }

    if (opportunity.volunteers.length >= opportunity.volunteersNeeded) {
      return res.status(400).json({ success: false, message: "This volunteer opportunity is already full." });
    }

    opportunity.volunteers.push(userId);
    await opportunity.save();

    res.status(200).json({
      success: true,
      message: "Successfully signed up for the opportunity!",
      opportunity,
    });
  } catch (error) {
    console.error("Sign Up Volunteer Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// POST /volunteer-opportunities/:id/leave — User cancels sign-up
exports.leaveOpportunity = async (req, res) => {
  try {
    const opportunity = await VolunteerOpportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: "Opportunity not found" });
    }

    const userId = req.user.id;
    if (!opportunity.volunteers.includes(userId)) {
      return res.status(400).json({ success: false, message: "You are not signed up for this opportunity." });
    }

    opportunity.volunteers = opportunity.volunteers.filter((id) => id.toString() !== userId.toString());
    await opportunity.save();

    res.status(200).json({
      success: true,
      message: "Successfully cancelled your volunteer sign-up.",
      opportunity,
    });
  } catch (error) {
    console.error("Leave Volunteer Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
