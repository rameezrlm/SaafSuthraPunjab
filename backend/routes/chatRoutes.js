const express = require("express");
const router = express.Router();
const { isAuthenticated } = require("../middlewares/auth");
const { getMyConversations, startChatByEmail, startChatById, clearChat, deleteConversation, queryBot, beautifyDescription, predictImage, deleteMessageForEveryone, deleteMessageForMe } = require("../controllers/chatController");

router.get("/conversations", isAuthenticated, getMyConversations);
router.post("/start", isAuthenticated, startChatByEmail);
router.post("/start-by-id", isAuthenticated, startChatById);
router.delete("/clear/:conversationId", isAuthenticated, clearChat);
router.delete("/delete/:conversationId", isAuthenticated, deleteConversation);
router.delete("/message/:messageId/everyone", isAuthenticated, deleteMessageForEveryone);
router.delete("/message/:messageId/me", isAuthenticated, deleteMessageForMe);
router.post("/bot-query", queryBot);
router.post("/beautify-description", isAuthenticated, beautifyDescription);
router.post("/predict-image", isAuthenticated, predictImage);

module.exports = router;
