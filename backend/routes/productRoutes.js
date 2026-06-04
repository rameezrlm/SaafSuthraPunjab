const express = require('express');
const { isAuthenticated, isOptionalAuthenticated } = require('../middlewares/auth');
const { authorizeRoles } = require('../middlewares/authorizeRoles');
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getMyProducts,
  searchProducts,
  filterProducts,
  getProductsPaginated,
  getTrendingProducts,
  toggleProductStatus,
  getIncomingDonations,
  acceptDonation,
  rejectDonation,
  updateNgoStatus
} = require("../controllers/productController");
const { getCategories } = require("../controllers/categoryController");

const router = express.Router();

router.get("/categories", isOptionalAuthenticated, getCategories);
router.post("/products", isAuthenticated, authorizeRoles("user","ngo"), createProduct);
router.get("/products", isOptionalAuthenticated, getAllProducts);
router.get("/products/incoming", isAuthenticated, authorizeRoles("ngo"), getIncomingDonations);
router.get("/products/me", isAuthenticated, getMyProducts);

router.get("/products/search", isOptionalAuthenticated, searchProducts);
router.get("/products/filter", isOptionalAuthenticated, filterProducts);

router.get("/products/paginated", isOptionalAuthenticated, getProductsPaginated);
router.get("/products/trending", isOptionalAuthenticated, getTrendingProducts);
router.get("/products/:id", isOptionalAuthenticated, getProductById);
router.patch("/products/:id", isAuthenticated, updateProduct);
router.patch("/products/:id/toggle-status", isAuthenticated, toggleProductStatus);
router.patch("/products/:id/accept", isAuthenticated, authorizeRoles("ngo"), acceptDonation);
router.patch("/products/:id/reject", isAuthenticated, authorizeRoles("ngo"), rejectDonation);
router.patch("/products/:id/ngo-status", isAuthenticated, authorizeRoles("ngo"), updateNgoStatus);
router.delete("/products/:id", isAuthenticated, deleteProduct);

module.exports = router;