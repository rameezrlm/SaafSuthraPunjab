const express = require("express");
const router = express.Router();
const { isAuthenticated } = require("../middlewares/auth");
const { authorizeRoles } = require("../middlewares/authorizeRoles");
const {
  createSlider,
  getSliders,
  deleteSlider,
  updateSliderStatus,
  getAllSlidersAdmin,
} = require("../controllers/sliderController");

router.get("/sliders", getSliders);
router.get("/admin/sliders", isAuthenticated, authorizeRoles("admin"), getAllSlidersAdmin);

router.post("/admin/sliders", isAuthenticated, authorizeRoles("admin"), createSlider);
router.patch("/admin/sliders/:id/status", isAuthenticated, authorizeRoles("admin"), updateSliderStatus);
router.delete("/admin/sliders/:id", isAuthenticated, authorizeRoles("admin"), deleteSlider);

module.exports = router;
