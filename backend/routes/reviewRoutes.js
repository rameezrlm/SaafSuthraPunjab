const express = require("express");
const router = express.Router();
const { isAuthenticated } = require("../middlewares/auth");
const { createReview,updateReview, deleteReview, getProductReviews, getMyReviews } = require("../controllers/reviewControllers");
const { authorizeRoles } = require("../middlewares/authorizeRoles");


// Create review
router.post(
  "/",
  isAuthenticated,
  createReview
);


// Update review
router.put(
  "/:id",
  isAuthenticated,
  updateReview
);


// Delete review
router.delete(
  "/:id",
  isAuthenticated,
  deleteReview
);


// Get reviews of a product
router.get(
  "/product/:productId",
  getProductReviews
);


// Get logged in user reviews
router.get(
  "/my-reviews",
  isAuthenticated,
  getMyReviews
);


// Admin delete review
router.delete(
  "/admin/:id",
  isAuthenticated,
  authorizeRoles("user"),
  deleteReview
);

module.exports = router;