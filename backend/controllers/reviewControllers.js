const Review = require("../models/reviewModel");
const Product = require("../models/productModel");


// Create Review
exports.createReview = async (req, res) => {
  try {
    // Accept both 'product' and 'productId' field names from frontend
    const productId = req.body.productId || req.body.product;
    const { rating, comment } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: "productId is required" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (product.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot review your own listing"
      });
    }

    const alreadyReviewed = await Review.findOne({
      user: req.user._id,
      product: productId
    });

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: "You already reviewed this product"
      });
    }

    const review = await Review.create({
      user: req.user._id,
      product: productId,
      rating,
      comment
    });

    // Populate user so frontend can display reviewer name immediately
    await review.populate("user", "name");

    await updateProductRatings(productId);

    res.status(201).json({
      success: true,
      review
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



// Update Review
exports.updateReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found"
      });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized"
      });
    }

    review.rating = rating || review.rating;
    review.comment = comment || review.comment;

    await review.save();

    // Populate user so frontend can display reviewer name immediately after edit
    await review.populate("user", "name");

    await updateProductRatings(review.product);

    res.json({
      success: true,
      review
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



// Delete Review
exports.deleteReview = async (req, res) => {
  try {

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found"
      });
    }

    if (
      review.user.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized"
      });
    }

    const productId = review.product;

    await review.deleteOne();

    await updateProductRatings(productId);

    res.json({
      success: true,
      message: "Review deleted"
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



// Get Reviews for Product
exports.getProductReviews = async (req, res) => {
  try {

    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({
      product: req.params.productId
    })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({
      product: req.params.productId
    });

    res.json({
      success: true,
      count: reviews.length,
      total,
      page,
      reviews
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



// Get Logged-in User Reviews
exports.getMyReviews = async (req, res) => {
  try {

    const reviews = await Review.find({
      user: req.user._id
    }).populate("product", "name price");

    res.json({
      success: true,
      reviews
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



// Helper: Update Product Ratings
async function updateProductRatings(productId) {

  const stats = await Review.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      ratingsAverage: stats[0].avgRating,
      ratingsCount: stats[0].count
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      ratingsAverage: 0,
      ratingsCount: 0
    });
  }
}