const express = require("express");
const router = express.Router();

const { isAuthenticated } = require("../middlewares/auth");
const { authorizeRoles } = require("../middlewares/authorizeRoles");

const {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAllProducts,
  getDonations,
  deleteProduct,
  updateProductStatus,
  getAllReviews,
  deleteReview,
  getReports,
  resolveReport,
  getPendingNGOs,
  verifyNGO,
  getNgoDonations,
  getPremiumRequests,
  verifyPremiumAd,
  broadcastMessage,
  getInsights,
  getAllAdmins,
  addAdmin,
  updateAdminCredentials
} = require("../controllers/adminController");

const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} = require("../controllers/categoryController");

router.use(isAuthenticated, authorizeRoles("admin"));

router.get("/categories", getCategories);
router.post("/categories", createCategory);
router.put("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);
router.post("/broadcast", broadcastMessage);
router.get("/dashboard", getDashboardStats);
router.get("/insights", getInsights);

router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

router.get("/admins", getAllAdmins);
router.post("/admins", addAdmin);
router.put("/admins/:id", updateAdminCredentials);

router.get("/products", getAllProducts);
router.get("/products/premium-requests", getPremiumRequests);
router.delete("/products/:id", deleteProduct);
router.patch("/products/:id/status", updateProductStatus);
router.patch("/products/:id/verify-premium", verifyPremiumAd);

// NGOs Verification
router.get("/ngos", getPendingNGOs);
router.patch("/ngos/:id/verify", verifyNGO);
router.get("/ngos/:id/donations", getNgoDonations);

router.get("/reviews", getAllReviews);
router.delete("/reviews/:id", deleteReview);
router.patch("/reviews/:id", deleteReview);

router.get("/reports", getReports);
router.patch("/reports/:id/resolve", resolveReport);

module.exports = router;