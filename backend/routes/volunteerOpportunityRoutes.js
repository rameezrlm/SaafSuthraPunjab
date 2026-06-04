const express = require("express");
const router = express.Router();
const { isAuthenticated } = require("../middlewares/auth");
const { authorizeRoles } = require("../middlewares/authorizeRoles");
const {
  createOpportunity,
  getMyOpportunities,
  updateOpportunity,
  deleteOpportunity,
  getPublicOpportunities,
  signUpOpportunity,
  leaveOpportunity,
} = require("../controllers/volunteerOpportunityController");

// Public routes
router.get("/public", getPublicOpportunities);

// NGO only routes
router.post("/", isAuthenticated, authorizeRoles("ngo"), createOpportunity);
router.get("/me", isAuthenticated, authorizeRoles("ngo"), getMyOpportunities);
router.patch("/:id", isAuthenticated, authorizeRoles("ngo"), updateOpportunity);
router.delete("/:id", isAuthenticated, authorizeRoles("ngo"), deleteOpportunity);

// Normal User / Authenticated routes for signing up and leaving
router.post("/:id/signup", isAuthenticated, signUpOpportunity);
router.post("/:id/leave", isAuthenticated, leaveOpportunity);

module.exports = router;
