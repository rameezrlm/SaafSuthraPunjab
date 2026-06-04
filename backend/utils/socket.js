const socketIo = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/UserModel");
const Conversation = require("../models/ConversationModel");
const Message = require("../models/MessageModel");
const Offer = require("../models/OfferModel");

let io;
const onlineUsers = new Map(); // Track user IDs and their roles

module.exports = {
  init: (server, allowedOrigins) => {
    const isOriginAllowed = (origin) => {
      if (!origin) return true; // Allow non-browser clients
      
      // If no CORS_ORIGINS are explicitly configured, allow everything (per original behavior)
      if (allowedOrigins.length === 0) return true;
      
      // 1. Exact match in explicitly allowed origins
      if (allowedOrigins.includes(origin)) return true;
      
      // 2. Allow local development environments on any port (including local network IPs for mobile testing)
      if (
        /^https?:\/\/localhost(:\d+)?$/.test(origin) || 
        /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin) ||
        /^https?:\/\/192\.168\.\d+\.\d+(:\d+)?$/.test(origin) ||
        /^https?:\/\/10\.\d+\.\d+\.\d+(:\d+)?$/.test(origin) ||
        /^https?:\/\/172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+(:\d+)?$/.test(origin)
      ) {
        return true;
      }
      
      // 3. Allow all Vercel preview/production deployments
      if (/\.vercel\.app$/.test(origin)) {
        return true;
      }
      
      // 4. Allow the primary custom domain (and its www subdomain)
      if (/^https?:\/\/(www\.)?giverelife\.me$/.test(origin)) {
        return true;
      }
      
      return false;
    };

    io = socketIo(server, {
      cors: {
        origin(origin, callback) {
          if (isOriginAllowed(origin)) {
            return callback(null, true);
          }
          return callback(new Error('Not allowed by CORS'));
        },
        methods: ["GET", "POST"],
        credentials: true
      }
    });

    io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        if (!token) return next(new Error("Authentication error"));
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (!user) return next(new Error("User not found"));
        
        socket.user = user;
        next();
      } catch (err) {
        next(new Error("Authentication error"));
      }
    });

    const emitOnlineState = () => {
      io.emit("updateOnlineUsers", Array.from(onlineUsers.keys()));
      let users = 0;
      let ngos = 0;
      onlineUsers.forEach((role) => {
        if (role === "user") users++;
        else if (role === "ngo") ngos++;
      });
      io.emit("updateOnlineCounts", { users, ngos });
    };

    io.on("connection", (socket) => {
      const userId = socket.user.id.toString();
      console.log(`[Socket] User connected: ${socket.user.name} (${userId})`);
      
      onlineUsers.set(userId, socket.user.role || "user");
      emitOnlineState();

      // Join a room unique to this user id to receive personal notifications/messages
      socket.join(userId);

      socket.on("joinChat", (conversationId) => {
        socket.join(conversationId);
      });

      socket.on("sendMessage", async ({ conversationId, text, image, receiverId }) => {
        try {
          let uploadedImageUrl = "";
          if (image && image.startsWith("data:image")) {
            const cloudinary = require("./cloudinary");
            try {
              const result = await cloudinary.uploader.upload(image, {
                folder: "relife/chat",
              });
              uploadedImageUrl = result.secure_url;
            } catch (err) {
              console.error("Cloudinary chat image upload failed:", err);
            }
          }

          let conv;
          if (conversationId) {
            conv = await Conversation.findById(conversationId);
          } else if (receiverId) {
            // Find or create conversation
            conv = await Conversation.findOne({
              participants: { $all: [socket.user.id, receiverId] }
            });
            if (!conv) {
              conv = await Conversation.create({
                participants: [socket.user.id, receiverId],
                lastMessage: text || (uploadedImageUrl ? "[Photo]" : ""),
                updatedAt: Date.now()
              });
            }
          }

          if (!conv) return;

          const otherParticipantId = conv.participants.find(p => p.toString() !== socket.user.id.toString());
          const isRecipientOnline = onlineUsers.has(otherParticipantId.toString());

          const msg = await Message.create({
            conversationId: conv._id,
            sender: socket.user.id,
            text: text || "",
            image: uploadedImageUrl || "",
            status: isRecipientOnline ? "delivered" : "sent"
          });

          conv.lastMessage = text || (uploadedImageUrl ? "[Photo]" : "");
          conv.updatedAt = Date.now();
          await conv.save();

          // Populate sender and offer for frontend
          await msg.populate("sender", "name avatar");
          await msg.populate("offer");

          // Convert to plain object to avoid any Mongoose serialization issues with Socket.io
          const plainMsg = msg.toObject ? msg.toObject() : msg;

          // Emit to the conversation room
          io.to(conv._id.toString()).emit("newMessage", plainMsg);

          // Emit to all participants' personal rooms to ensure delivery even if they aren't in the chat view
          conv.participants.forEach(p => {
            io.to(p.toString()).emit("newMessage", plainMsg);
          });

          // Also emit to the specific recipient's personal room to notify them if they aren't in the chat view
          if (otherParticipantId) {
            // Create a DB notification
            const Notification = require("../models/notificationModel");
            await Notification.create({
              recipient: otherParticipantId,
              title: "New Message",
              message: `You have a new message from ${socket.user.name}`,
              type: "NEW_MESSAGE",
              relatedId: conv._id,
              relatedModel: "Chat",
              priority: "medium"
            });

            io.to(otherParticipantId.toString()).emit("chatNotification", {
              conversationId: conv._id.toString(),
              message: plainMsg
            });
          }

        } catch (error) {
          console.error("Socket send message error:", error);
        }
      });

      socket.on("markAsSeen", async ({ conversationId, userId: viewerId }) => {
        try {
          // Update all messages in this conversation not sent by the viewer to 'seen'
          await Message.updateMany(
            { conversationId, sender: { $ne: viewerId }, status: { $ne: "seen" } },
            { $set: { status: "seen" } }
          );
          // Broadcast to all participants' personal rooms that messages are seen
          const conv = await Conversation.findById(conversationId);
          if (conv) {
            conv.participants.forEach(p => {
              io.to(p.toString()).emit("messagesSeen", { conversationId: conv._id.toString(), viewerId });
            });
            io.to(conv._id.toString()).emit("messagesSeen", { conversationId: conv._id.toString(), viewerId });
          }
        } catch (err) {
          console.error("Mark as seen error:", err);
        }
      });

      socket.on("disconnect", () => {
        console.log(`[Socket] User disconnected: ${socket.user.name}`);
        onlineUsers.delete(userId);
        emitOnlineState();
      });
    });

    return io;
  },
  getIo: () => {
    if (!io) throw new Error("Socket.io not initialized!");
    return io;
  },
  getOnlineUserCount: () => {
    return onlineUsers ? onlineUsers.size : 0;
  },
  getOnlineCounts: () => {
    let users = 0;
    let ngos = 0;
    if (onlineUsers) {
      onlineUsers.forEach((role) => {
        if (role === "user") users++;
        else if (role === "ngo") ngos++;
      });
    }
    return { users, ngos };
  }
};
