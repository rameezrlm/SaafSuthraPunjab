const Offer = require("../models/OfferModel");
const Product = require("../models/productModel");
const Conversation = require("../models/ConversationModel");
const Message = require("../models/MessageModel");
const Notification = require("../models/notificationModel");

exports.createOffer = async (req, res) => {
  try {
    const { productId, price, note } = req.body;
    if (!productId || !price) {
      return res.status(400).json({ success: false, message: "Product ID and Price are required" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (product.seller.toString() === req.user.id.toString()) {
      return res.status(400).json({ success: false, message: "You cannot make an offer on your own listing" });
    }

    // Create offer record
    const offer = await Offer.create({
      product: productId,
      buyer: req.user.id,
      seller: product.seller,
      price,
      originalPrice: product.price,
      note
    });

    // Find or create conversation
    let conv = await Conversation.findOne({
      participants: { $all: [req.user.id, product.seller] }
    });

    if (!conv) {
      conv = await Conversation.create({
        participants: [req.user.id, product.seller],
        lastMessage: `Offered Rs ${price}`,
        updatedAt: Date.now()
      });
    } else {
      conv.lastMessage = `Offered Rs ${price}`;
      conv.updatedAt = Date.now();
      await conv.save();
    }

    // Create system/offer message
    const msg = await Message.create({
      conversationId: conv._id,
      sender: req.user.id,
      text: `Made an offer of Rs ${price} for "${product.title}"`,
      offer: offer._id,
      status: "sent"
    });

    await msg.populate("sender", "name avatar");
    await msg.populate("offer");

    // Emit live via socket
    const socketHelper = require("../utils/socket");
    try {
      const io = socketHelper.getIo();
      conv.participants.forEach(p => {
        io.to(p.toString()).emit("newMessage", msg);
      });
    } catch (err) {
      console.log("Socket emit skipped or not active");
    }

    // Create notification for seller
    await Notification.create({
      recipient: product.seller,
      title: "New Offer Received",
      message: `${req.user.name} made an offer of Rs ${price} for ${product.title}`,
      type: "OFFER_RECEIVED",
      relatedId: conv._id,
      relatedModel: "Chat",
      priority: "high"
    });

    res.status(201).json({ success: true, offer, message: "Offer submitted successfully!" });
  } catch (error) {
    console.error("Create offer error:", error);
    res.status(500).json({ success: false, message: "Server error creating offer" });
  }
};

exports.updateOfferStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    const offer = await Offer.findById(id).populate("product");
    if (!offer) {
      return res.status(404).json({ success: false, message: "Offer not found" });
    }

    if (offer.seller.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to respond to this offer" });
    }

    offer.status = status;
    await offer.save();

    // Notify buyer & seller in chat
    let conv = await Conversation.findOne({
      participants: { $all: [offer.buyer, offer.seller] }
    });

    if (conv) {
      conv.lastMessage = `Offer ${status}`;
      conv.updatedAt = Date.now();
      await conv.save();

      // Create new response message
      const msg = await Message.create({
        conversationId: conv._id,
        sender: req.user.id,
        text: `Offer ${status === 'accepted' ? 'ACCEPTED' : 'REJECTED'}: Rs ${offer.price} for "${offer.product.title}"`,
        offer: offer._id,
        status: "sent"
      });

      await msg.populate("sender", "name avatar");
      await msg.populate("offer");

      // Emit live via socket
      const socketHelper = require("../utils/socket");
      try {
        const io = socketHelper.getIo();
        conv.participants.forEach(p => {
          io.to(p.toString()).emit("newMessage", msg);
        });
      } catch (err) {
        console.log("Socket emit skipped or not active");
      }
    }

    // Create notification for buyer
    await Notification.create({
      recipient: offer.buyer,
      title: `Offer ${status === 'accepted' ? 'Accepted' : 'Rejected'}`,
      message: `Your offer of Rs ${offer.price} for ${offer.product.title} has been ${status}.`,
      type: "OFFER_UPDATED",
      relatedId: conv ? conv._id : null,
      relatedModel: "Chat",
      priority: "high"
    });

    res.status(200).json({ success: true, offer, message: `Offer ${status} successfully!` });
  } catch (error) {
    console.error("Update offer status error:", error);
    res.status(500).json({ success: false, message: "Server error updating offer" });
  }
};

exports.getMyOffers = async (req, res) => {
  try {
    const userId = req.user.id;

    const offers = await Offer.find({
      $or: [
        { buyer: userId },
        { seller: userId }
      ]
    })
    .populate("product", "title price images listingType")
    .populate("buyer", "name email avatar")
    .populate("seller", "name email avatar")
    .sort({ createdAt: -1 });

    const sent = offers.filter(o => o.buyer && o.buyer._id.toString() === userId.toString());
    const received = offers.filter(o => o.seller && o.seller._id.toString() === userId.toString());

    res.status(200).json({
      success: true,
      offers,
      sent,
      received
    });
  } catch (error) {
    console.error("Get my offers error:", error);
    res.status(500).json({ success: false, message: "Server error retrieving offers" });
  }
};
