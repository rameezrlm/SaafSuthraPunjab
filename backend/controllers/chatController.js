const Conversation = require("../models/ConversationModel");
const Message = require("../models/MessageModel");
const User = require("../models/UserModel");
const Product = require("../models/productModel");
const Offer = require("../models/OfferModel");

exports.getMyConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user.id
    })
      .populate("participants", "name avatar location createdAt")
      .populate("product", "title price images imageUrl condition")
      .sort("-updatedAt");

    // Format for frontend
    const formatted = await Promise.all(conversations.map(async (c) => {
      const peer = c.participants.find(p => p._id.toString() !== req.user.id.toString());
      
      let peerInfo = null;
      if (peer) {
        const adCount = await Product.countDocuments({ seller: peer._id, status: "available" });
        peerInfo = {
          id: peer._id,
          name: peer.name,
          avatar: peer.avatar?.url || peer.avatar || "",
          location: peer.location || "Pakistan",
          memberSince: peer.createdAt,
          adCount
        };
      }

      // Get last 50 messages for this conversation
      const msgs = await Message.find({
        conversationId: c._id,
        deletedFor: { $ne: req.user.id }
      })
        .populate("offer")
        .sort("createdAt")
        .limit(50);
        
      return {
        id: c._id,
        peer: peerInfo,
        product: c.product ? {
          id: c.product._id,
          title: c.product.title,
          price: c.product.price,
          imageUrl: c.product.images && c.product.images.length > 0 ? (c.product.images[0].url || c.product.images[0]) : c.product.imageUrl,
          condition: c.product.condition
        } : null,
        lastMessageAt: c.updatedAt,
        messages: msgs.map(m => ({
          id: m._id,
          text: m.text,
          image: m.image || "",
          from: m.sender.toString() === req.user.id.toString() ? "me" : "them",
          status: m.status,
          at: m.createdAt,
          isDeleted: m.isDeleted || false,
          offer: m.offer ? {
            id: m.offer._id,
            product: m.offer.product,
            price: m.offer.price,
            originalPrice: m.offer.originalPrice,
            status: m.offer.status,
            note: m.offer.note
          } : null
        }))
      };
    }));

    res.status(200).json({ success: true, conversations: formatted });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching conversations" });
  }
};

exports.startChatByEmail = async (req, res) => {
  try {
    let { email, productId } = req.body;
    if (!email) return res.status(400).json({ success: false, message: "Email required" });
    
    email = email.trim().toLowerCase();
    const targetUser = await User.findOne({ email });
    if (!targetUser) return res.status(404).json({ success: false, message: "User not found" });
    if (targetUser._id.toString() === req.user.id.toString()) {
      return res.status(400).json({ success: false, message: "Cannot chat with yourself" });
    }

    let conv = await Conversation.findOne({
      participants: { $all: [req.user.id, targetUser._id] },
      product: productId || null
    });

    if (!conv) {
      conv = await Conversation.create({
        participants: [req.user.id, targetUser._id],
        product: productId || null,
        lastMessage: "",
        updatedAt: Date.now()
      });
    }

    res.status(200).json({ success: true, conversationId: conv._id, peer: { id: targetUser._id, name: targetUser.name, avatar: targetUser.avatar?.url || targetUser.avatar || "" } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.startChatById = async (req, res) => {
  try {
    const { userId, productId } = req.body;
    if (!userId) return res.status(400).json({ success: false, message: "User ID required" });
    
    const targetUser = await User.findById(userId);
    if (!targetUser) return res.status(404).json({ success: false, message: "User not found" });
    if (targetUser._id.toString() === req.user.id.toString()) {
      return res.status(400).json({ success: false, message: "Cannot chat with yourself" });
    }

    let conv = await Conversation.findOne({
      participants: { $all: [req.user.id, targetUser._id] },
      product: productId || null
    });

    if (!conv) {
      conv = await Conversation.create({
        participants: [req.user.id, targetUser._id],
        product: productId || null,
        lastMessage: "",
        updatedAt: Date.now()
      });
    }

    res.status(200).json({ success: true, conversationId: conv._id, peer: { id: targetUser._id, name: targetUser.name, avatar: targetUser.avatar?.url || targetUser.avatar || "" } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.clearChat = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const conv = await Conversation.findOne({ _id: conversationId, participants: req.user.id });
    if (!conv) return res.status(403).json({ success: false, message: "Not authorized" });
    
    await Message.deleteMany({ conversationId });
    res.status(200).json({ success: true, message: "Chat cleared" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error clearing chat" });
  }
};

exports.deleteConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const conv = await Conversation.findOne({ _id: conversationId, participants: req.user.id });
    if (!conv) return res.status(403).json({ success: false, message: "Not authorized" });

    await Message.deleteMany({ conversationId });
    await Conversation.findByIdAndDelete(conversationId);
    res.status(200).json({ success: true, message: "Conversation deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting conversation" });
  }
};

const axios = require("axios");

exports.queryBot = async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ success: false, message: "Question required" });
    }

    const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL || "http://localhost:5005/query";
    const GROQ_API_KEY = process.env.GROQ_API_KEY;

    try {
      // 1. Try to query the Python RAG service
      const response = await axios.post(RAG_SERVICE_URL, { question }, { timeout: 8000 });
      if (response.data && response.data.success) {
        return res.status(200).json({
          success: true,
          answer: response.data.answer,
          sources: response.data.sources || [],
          mode: "RAG"
        });
      }
    } catch (ragError) {
      console.log("⚠️ Python RAG Service unavailable, falling back to direct Groq completions:", ragError.message);
    }

    // 2. Direct Groq Completion Fallback (fault-tolerant)
    const systemPrompt = `You are Relife Bot, a highly intelligent and friendly AI assistant for the Relife platform.
Your mission is to help users understand how to use Relife (Pakistan's leading circular economy and marketplace platform).
Provide helpful, concise, and professional answers about buying, selling, circularity, safety, and NGO donations on Relife.

Here is the platform knowledge base:
- Relife allows users to Buy, Sell, and Donate pre-loved items, reducing landfill waste and supporting verified local NGOs.
- Posting Ads: Users can post up to 10 free active listings. Tapping "+ Sell" starts the posting flow. Ads remain active for 60 days.
- Safety: Meet in public places (e.g. malls/cafes), bring a friend, and do not share OTPs, passwords, or bank PINs. Block or report suspicious users via the chat menu.
- Featured Ads: Appear at the top. Packages: Starter is PKR 999/mo (5 featured slots), Professional is PKR 2499/mo (15 slots + analytics).
- Boosting Ads: "Boost to Top" pins listings to the top. 1 Day = PKR 99, 3 Days = PKR 249, 7 Days = PKR 499.
- Relife Car Inspections: 150-point report by certified mechanics within 24 hours. Book from car listings for PKR 1,500.

Keep your answers friendly, clean, and within 3-4 sentences.`;

    const groqResponse = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Question: ${question}` }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.2
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        timeout: 10000
      }
    );

    if (groqResponse.data && groqResponse.data.choices && groqResponse.data.choices[0]) {
      const answer = groqResponse.data.choices[0].message.content;
      return res.status(200).json({
        success: true,
        answer,
        sources: [],
        mode: "Groq-Fallback"
      });
    }

    throw new Error("Invalid response format from Groq API");

  } catch (error) {
    console.error("❌ Support Bot query error:", error.message);
    res.status(500).json({
      success: false,
      message: "An error occurred while processing your request. Please try again later."
    });
  }
};

exports.beautifyDescription = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, message: "Text is required to beautify" });
    }

    const BEAUTIFY_SERVICE_URL = process.env.BEAUTIFY_SERVICE_URL || "http://localhost:5005/beautify";
    const GROQ_API_KEY = process.env.GROQ_API_KEY;

    try {
      // 1. Try to query the Python RAG service /beautify endpoint
      const response = await axios.post(BEAUTIFY_SERVICE_URL, { text }, { timeout: 8000 });
      if (response.data && response.data.success) {
        return res.status(200).json({
          success: true,
          improved: response.data.improved,
          mode: "Python-Service"
        });
      }
    } catch (serviceError) {
      console.log("⚠️ Python Beautify Service unavailable, falling back to direct Groq completion:", serviceError.message);
    }

    // 2. Direct Groq Completion Fallback (fault-tolerant)
    const systemPrompt = "You are a professional product description improver.";
    const userPrompt = `Your task:
- Fix spelling mistakes
- Improve grammar
- Make the sentence clean and professional
- Keep the original meaning
- Make it suitable for marketplace listings

User Input:
"${text}"

Only return the improved sentence.`;

    const groqResponse = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.5,
        max_tokens: 150
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        timeout: 10000
      }
    );

    if (groqResponse.data && groqResponse.data.choices && groqResponse.data.choices[0]) {
      let improved = groqResponse.data.choices[0].message.content;
      // Strip outer quotes that LLaMA often wraps the text in
      improved = improved.trim().replace(/^["']|["']$/g, "");
      return res.status(200).json({
        success: true,
        improved,
        mode: "Groq-Fallback"
      });
    }

    throw new Error("Invalid response format from Groq API");

  } catch (error) {
    console.error("❌ Description Beautify error:", error.message);
    res.status(500).json({
      success: false,
      message: "An error occurred while beautifying the description. Please try again."
    });
  }
};

exports.predictImage = async (req, res) => {
  try {
    const { image } = req.body; 
    if (!image) {
      return res.status(400).json({ success: false, message: "Image is required" });
    }

    const GROQ_API_KEY = process.env.GROQ_API_KEY;

    const systemPrompt = `You are an expert product identification and cataloging assistant for marketplaces.

When given a product image, respond ONLY with a valid JSON object. No markdown, no backticks, no explanation.

Always include these base fields (use null if not identifiable):
- title: product name
- brand: manufacturer/brand name
- category: main product category
- subcategory: specific subcategory
- condition: "New", "Used - Like New", "Used - Good", "Used - Fair" (assume Used-Good if unclear)
- color: primary color(s)
- material: main material(s)
- estimated_price: price range in USD (e.g. "$20-$40")
- description: 1-2 sentence marketplace-ready product description
- keywords: array of 5-7 search keywords
- target_audience: who this product is for

Auto-add product-type-specific fields:
- Electronics: model, connectivity, battery, storage, display, camera, os, voltage
- Clothing/Fashion: size, fabric, style, gender, season
- Furniture/Home: dimensions, weight, assembly_required, room_type
- Food/Grocery: ingredients, allergens, weight, expiry
- Tools/Hardware: power_source, voltage, included_accessories
- Toys/Games: age_range, number_of_players, battery_required
- Books/Media: author, genre, format, language

Output pure JSON only. No extra text.`;

    const groqResponse = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "meta-llama/llama-4-scout-17b-16e-instruct", // Exact LLaMA 4 Scout model from notebook
        messages: [
          { 
            role: "user", 
            content: [
              { type: "text", text: systemPrompt + "\n\nAnalyze this product image." },
              { type: "image_url", image_url: { url: image } }
            ]
          }
        ],
        temperature: 0.2,
        max_tokens: 1000
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        timeout: 25000
      }
    );

    if (groqResponse.data && groqResponse.data.choices && groqResponse.data.choices[0]) {
      let content = groqResponse.data.choices[0].message.content;
      content = content.replace(/```json/g, '').replace(/```/g, '').trim();
      
      let parsed = {};
      try {
        parsed = JSON.parse(content);
      } catch (e) {
        console.error("Failed to parse JSON from AI", content);
      }
      
      return res.status(200).json({
        success: true,
        prediction: parsed
      });
    }

    throw new Error("Invalid response from Groq API");
  } catch (error) {
    console.error("❌ Image predict error:", error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: "An error occurred while analyzing the image."
    });
  }
};

exports.deleteMessageForEveryone = async (req, res) => {
  try {
    const { messageId } = req.params;
    const msg = await Message.findById(messageId);
    if (!msg) {
      return res.status(404).json({ success: false, message: "Message not found" });
    }

    // Verify sender
    if (msg.sender.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this message for everyone" });
    }

    const conversationId = msg.conversationId;

    // Update message text and flags rather than deleting document
    msg.text = "This message was deleted";
    msg.image = "";
    msg.isDeleted = true;
    msg.offer = undefined;
    await msg.save();

    // Update conversation last message if this was the last message
    const remainingMsgs = await Message.find({ conversationId }).sort("-createdAt").limit(1);
    if (remainingMsgs.length > 0 && remainingMsgs[0]._id.toString() === messageId.toString()) {
      await Conversation.findByIdAndUpdate(conversationId, { lastMessage: "This message was deleted" });
    }

    // Emit live via socket
    try {
      const socketHelper = require("../utils/socket");
      const io = socketHelper.getIo();
      io.to(conversationId.toString()).emit("messageDeleted", {
        messageId,
        conversationId: conversationId.toString(),
        deleteType: "everyone"
      });
    } catch (socketErr) {
      console.warn("Socket notification skipped on message delete:", socketErr.message);
    }

    res.status(200).json({ success: true, message: "Message deleted for everyone" });
  } catch (error) {
    console.error("Delete message for everyone error:", error);
    res.status(500).json({ success: false, message: "Error deleting message for everyone" });
  }
};

exports.deleteMessageForMe = async (req, res) => {
  try {
    const { messageId } = req.params;
    const msg = await Message.findById(messageId);
    if (!msg) {
      return res.status(404).json({ success: false, message: "Message not found" });
    }

    const conversationId = msg.conversationId;
    const conv = await Conversation.findOne({ _id: conversationId, participants: req.user.id });
    if (!conv) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    // Add current user to deletedFor list
    if (!msg.deletedFor.includes(req.user.id)) {
      msg.deletedFor.push(req.user.id);
      await msg.save();
    }

    // Emit live via socket to the current user's personal room
    try {
      const socketHelper = require("../utils/socket");
      const io = socketHelper.getIo();
      io.to(req.user.id.toString()).emit("messageDeleted", {
        messageId,
        conversationId: conversationId.toString(),
        deleteType: "me"
      });
    } catch (socketErr) {
      console.warn("Socket notification skipped on message delete for me:", socketErr.message);
    }

    res.status(200).json({ success: true, message: "Message deleted for you" });
  } catch (error) {
    console.error("Delete message for me error:", error);
    res.status(500).json({ success: false, message: "Error deleting message for you" });
  }
};
