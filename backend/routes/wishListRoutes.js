
const express = require('express');
const { isAuthenticated } = require('../middlewares/auth');

const {
    getWishlist,
    toggleWishlist,
    clearWishlist
} = require('../controllers/wishList');
const { authorizeRoles } = require('../middlewares/authorizeRoles');
const router = express.Router();

router.patch(
    '/wishlist/:productId',
    isAuthenticated,
    authorizeRoles('user', 'ngo', 'admin'),
    toggleWishlist
);
router.get(
    '/wishlist',
    isAuthenticated,
    authorizeRoles('user', 'ngo', 'admin'),
    getWishlist
);

router.delete("/wishlist", isAuthenticated, authorizeRoles('user', 'ngo', 'admin'), clearWishlist);
module.exports = router;