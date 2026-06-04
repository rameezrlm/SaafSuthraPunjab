const Ticket = require("../models/ticketModel");

// Create Support Ticket
exports.createTicket = async (req, res) => {
  try {
    const { subject, message, category, urgency } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ success: false, message: "Subject and message are required" });
    }

    const ticket = await Ticket.create({
      user: req.user._id,
      subject,
      message,
      category,
      urgency,
    });

    res.status(201).json({
      success: true,
      ticket,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Support Tickets (Admin only)
exports.getAllTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      tickets,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Resolve Support Ticket (Admin only)
exports.resolveTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found" });
    }

    ticket.status = "resolved";
    await ticket.save();

    res.json({
      success: true,
      message: "Ticket marked as resolved",
      ticket,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
