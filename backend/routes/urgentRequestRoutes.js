const express = require("express");
const router = express.Router();
const { isAuthenticated } = require("../middlewares/auth");
const { authorizeRoles } = require("../middlewares/authorizeRoles");
const {
  createRequest,
  getMyRequests,
  updateRequest,
  deleteRequest,
  getPublicRequests,
} = require("../controllers/urgentRequestController");

// Public — no auth needed
router.get("/public", getPublicRequests);

// NGO-only routes
router.post("/", isAuthenticated, authorizeRoles("ngo"), createRequest);
router.get("/me", isAuthenticated, authorizeRoles("ngo"), getMyRequests);
router.patch("/:id", isAuthenticated, authorizeRoles("ngo"), updateRequest);
router.delete("/:id", isAuthenticated, authorizeRoles("ngo"), deleteRequest);

module.exports = router;
