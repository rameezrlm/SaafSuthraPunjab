const WishList = require("../models/wishListModel");

exports.toggleWishlist = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;

    const existing = await WishList.findOne({
      user: userId,
      "items.product": productId
    });

    if (existing) {
      await WishList.deleteOne({
        user: userId,
        "items.product": productId
      });

      return res.status(200).json({
        success: true,
        message: "Product removed from wishlist",
        isWishlisted: false
      });
    }

    await WishList.create({
      user: userId,
      items: { product: productId }
    });

    return res.status(200).json({
      success: true,
      message: "Product added to wishlist",
      isWishlisted: true
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const items = await WishList.find({ user: userId })
      .populate("items.product")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await WishList.countDocuments({ user: userId });

    res.json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: items
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.clearWishlist = async (req, res) => {
  try {

    const userId = req.user.id;
    await WishList.deleteMany({ user: userId });
    res.json({
      success: true,
      message: "Wishlist cleared"
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};