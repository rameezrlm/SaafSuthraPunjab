const express = require("express");
const router = express.Router();
const { isAuthenticated } = require("../middlewares/auth");
const { authorizeRoles } = require("../middlewares/authorizeRoles");
const {
  createUpdate,
  getMyUpdates,
  getMyReceivedDonations,
  getPublicUpdates,
  deleteUpdate,
} = require("../controllers/impactUpdateController");

// Public routes
router.get("/public", getPublicUpdates);

// NGO only routes
router.post("/", isAuthenticated, authorizeRoles("ngo"), createUpdate);
router.get("/me", isAuthenticated, authorizeRoles("ngo"), getMyUpdates);
router.get("/my-donations", isAuthenticated, authorizeRoles("ngo"), getMyReceivedDonations);
router.delete("/:id", isAuthenticated, authorizeRoles("ngo"), deleteUpdate);

module.exports = router;
