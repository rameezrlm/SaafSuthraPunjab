const express = require("express");
const router = express.Router();

const { isAuthenticated } = require("../middlewares/auth");

const {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
  getUnreadCount
} = require("../controllers/notificationController");

router.get("/", isAuthenticated, getMyNotifications);
router.get("/unread-count", isAuthenticated, getUnreadCount);
router.patch("/:id/read", isAuthenticated, markAsRead);
router.patch("/read-all", isAuthenticated, markAllAsRead);
router.delete("/:id", isAuthenticated, deleteNotification);
router.delete("/", isAuthenticated, clearAllNotifications);

module.exports = router;