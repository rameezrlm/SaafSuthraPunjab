const express = require("express");
const router = express.Router();

const { isAuthenticated } = require("../middlewares/auth");
const { authorizeRoles } = require("../middlewares/authorizeRoles");

const {
  getMyProfile,
  updateMyProfile,
  changePassword,
  deleteMyAccount,
  getUserProfileByAdmin,
  createNGOProfile,
  reportUser,
  disconnectGoogle,
  getVerifiedNGOs
} = require("../controllers/profileController");

router.get("/me", isAuthenticated, getMyProfile);
router.put("/me", isAuthenticated, updateMyProfile);
router.post("/ngo", isAuthenticated, createNGOProfile);
router.get("/verified-ngos", isAuthenticated, getVerifiedNGOs);
router.put("/change-password", isAuthenticated, changePassword);
router.delete("/me", isAuthenticated, deleteMyAccount);
router.post("/report", isAuthenticated, reportUser);
router.put("/google-disconnect", isAuthenticated, disconnectGoogle);

router.get(
  "/admin/:userId",
  isAuthenticated,
  authorizeRoles("admin"),
  getUserProfileByAdmin
);

module.exports = router;    