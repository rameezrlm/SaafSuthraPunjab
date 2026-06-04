const Product = require("../models/productModel");
const User = require("../models/UserModel");
const cloudinary = require("../utils/cloudinary");

const filterSellerPhones = (products, userId) => {
  const list = Array.isArray(products) ? products : [products];
  list.forEach(p => {
    if (p && p.seller) {
      const sellerId = p.seller._id ? p.seller._id.toString() : p.seller.toString();
      const isOwner = userId && sellerId === userId.toString();
      if (!isOwner && p.seller.showPhone === false) {
        p.seller.phone = undefined;
      }
    }
  });
};

const checkApprovedNgo = async (user) => {
  if (!user || user.role !== 'ngo') return false;
  try {
    const Ngo = require("../models/ngoModel");
    const ngoProfile = await Ngo.findOne({ user: user._id || user.id });
    return !!(ngoProfile && ngoProfile.verificationStatus === 'approved');
  } catch (err) {
    console.error("Error checking NGO status:", err);
    return false;
  }
};


exports.createProduct = async (req, res) => {
  try {
    const {
      mainCategory,
      subCategory,
      title,
      description,
      price,
      listingType,
      condition,
      quantity,
      location,
      specifications,
      images,
      status,
      contactName,
      contactPhone,
      isPremium,
      premiumReceipt,
      designatedNgo
    } = req.body;

    if (
      !mainCategory ||
      !subCategory ||
      !title ||
      !description ||
      price === undefined ||
      price === null ||
      !listingType ||
      !condition ||
      !location ||
      !location.city ||
      !location.country
    ) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
      });
    }

    const seller = req.user.id;

    const existingProduct = await Product.findOne({
      seller,
      title,
      listingType,
    });

    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: "You already posted this product",
      });
    }

    // --- CLOUDINARY UPLOAD LOGIC ---
    let imagesLinks = [];

    if (images && images.length > 0) {
      const uploadPromises = images.map(async (img, i) => {
        // If it's already an object with a real URL (not base64), skip upload
        if (typeof img === 'object' && img.url && img.url.startsWith('http')) {
          return img;
        }

        // Get the image data (either the string itself or the .url property if it's an object)
        const imageData = typeof img === 'object' ? img.url : img;

        try {
          const result = await cloudinary.uploader.upload(imageData, {
            folder: "relife/products",
          });

          return {
            public_id: result.public_id,
            url: result.secure_url,
          };
        } catch (uploadErr) {
          console.error("Cloudinary upload error index", i, uploadErr);
          return null;
        }
      });

      const uploadedImages = await Promise.all(uploadPromises);
      imagesLinks = uploadedImages.filter((img) => img !== null);
    }
    // --------------------------------

    // --- UPLOAD PREMIUM RECEIPT IF SUBMITTED ---
    let premiumReceiptUrl = "";
    if (isPremium && premiumReceipt) {
      try {
        const result = await cloudinary.uploader.upload(premiumReceipt, {
          folder: "relife/receipts",
        });
        premiumReceiptUrl = result.secure_url;
      } catch (receiptErr) {
        console.error("Receipt upload error:", receiptErr);
      }
    }

    const product = await Product.create({
      seller,
      mainCategory,
      subCategory,
      title,
      description,
      price,
      listingType,
      condition,
      quantity,
      location,
      specifications,
      images: imagesLinks,
      status: status || "available",
      isPremium: !!isPremium,
      premiumReceipt: premiumReceiptUrl,
      premiumStatus: isPremium ? "pending" : "none",
      isFeatured: req.user.role === "admin" ? true : false,
      designatedNgo: listingType === 'donate' ? designatedNgo : undefined,
      contactName,
      contactPhone
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Add Product Error:", error);
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors || {})[0];
      return res.status(400).json({
        success: false,
        message: firstError?.message || "Validation failed",
      });
    }
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.getAllProducts = async (req, res) => {
  try {
    const filter = { status: "available" };
    const isApprovedNgo = await checkApprovedNgo(req.user);

    // Only approved NGOs can see donation items, and specifically those designated to them
    if (!isApprovedNgo) {
      filter.listingType = 'sell';
    } else {
      if (!filter.$and) filter.$and = [];
      filter.$and.push({
        $or: [
          { listingType: 'sell' },
          { listingType: 'donate', designatedNgo: req.user.id }
        ]
      });
    }

    const products = await Product.find(filter)
      .populate("seller", "name email phone showPhone")
      .sort({ createdAt: -1 });

    filterSellerPhones(products, req.user?.id);

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Server Error"
    });

  }
};


exports.getMyProducts = async (req, res) => {
  try {

    const products = await Product.find({
      seller: req.user.id
    })
      .sort({ createdAt: -1 })
      .populate("seller", "name email avatar createdAt location phone");

    res.status(200).json({
      success: true,
      products
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Server Error"
    });

  }
};


exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    // Identify the unique viewer (User ID for logged-in users, IP address for guest users)
    const viewerId = req.user ? req.user._id.toString() : (req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip);
    const isSeller = req.user && product.seller.toString() === req.user._id.toString();

    if (viewerId && !isSeller && !product.viewedBy.includes(viewerId)) {
      product.viewedBy.push(viewerId);
      product.views = (product.views || 0) + 1;
      await product.save({ validateBeforeSave: false });
    }

    // Populate seller information before sending response
    await product.populate("seller", "name email avatar createdAt location phone showPhone");

    filterSellerPhones(product, req.user?.id);

    res.status(200).json({
      success: true,
      product
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};


exports.updateProduct = async (req, res) => {
  try {

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    if (product.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized"
      });
    }

    delete req.body.seller;
    if (req.user.role !== 'admin') {
      delete req.body.isPremium;
    }

    // --- CLOUDINARY UPDATE LOGIC ---
    if (req.body.images && req.body.images.length > 0) {
      const uploadPromises = req.body.images.map(async (img, i) => {
        // If it's already a Cloudinary object with a real URL, keep it
        if (typeof img === 'object' && img.url && img.url.startsWith('http')) {
          return img;
        }

        // If it's a string URL from frontend, keep it as is
        if (typeof img === 'string' && img.startsWith('http')) {
          return { url: img };
        }

        const imageData = typeof img === 'object' ? img.url : img;

        // If it's a base64 string, upload it
        try {
          const result = await cloudinary.uploader.upload(imageData, {
            folder: "relife/products",
          });
          return {
            public_id: result.public_id,
            url: result.secure_url,
          };
        } catch (err) {
          console.error("Update image upload failed", err);
          return null;
        }
      });
      
      const uploadedImages = await Promise.all(uploadPromises);
      req.body.images = uploadedImages.filter(img => img !== null);
    }
    // --------------------------------

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      success: true,
      product: updatedProduct
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    if (product.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized"
      });
    }

    // Cascade delete reviews & wishlist items associated with this product
    const Review = require("../models/reviewModel");
    const WishList = require("../models/wishListModel");

    await Review.deleteMany({ product: productId });
    await WishList.deleteMany({ "items.product": productId });

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    console.error("Delete product cascade error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });

  }
};

// GET /products/search?keyword=laptop
exports.searchProducts = async (req, res) => {
  try {
    const { keyword } = req.query;
    const filter = {
      status: "available"
    };

    if (keyword) {
      const searchRegex = new RegExp(keyword.trim(), "i");
      filter.$or = [
        { title: { $regex: searchRegex } },
        { description: { $regex: searchRegex } },
        { mainCategory: { $regex: searchRegex } },
        { subCategory: { $regex: searchRegex } }
      ];
    }

    const isApprovedNgo = await checkApprovedNgo(req.user);

    // Only approved NGOs can see donation items, and specifically those designated to them
    if (!isApprovedNgo) {
      filter.listingType = 'sell';
    } else {
      if (!filter.$and) filter.$and = [];
      filter.$and.push({
        $or: [
          { listingType: 'sell' },
          { listingType: 'donate', designatedNgo: req.user.id }
        ]
      });
    }

    const products = await Product.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .populate("seller", "name email avatar createdAt location phone showPhone");

    filterSellerPhones(products, req.user?.id);

    res.status(200).json({
      success: true,
      results: products.length,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Search failed"
    });
  }
};


// GET /products/filter?city=Lahore&condition=Good&minPrice=100
exports.filterProducts = async (req, res) => {
  try {
    const {
      mainCategory,
      subCategory,
      city,
      condition,
      minPrice,
      maxPrice,
      listingType,
      keyword,
      sort,
      seller
    } = req.query;

    let filter = { status: "available" };

    const isApprovedNgo = await checkApprovedNgo(req.user);

    // Only approved NGOs can see donation items, and specifically those designated to them
    if (!isApprovedNgo) {
      filter.listingType = 'sell';
    } else if (listingType === 'sell') {
      filter.listingType = 'sell';
    } else if (listingType === 'donate') {
      filter.listingType = 'donate';
      filter.designatedNgo = req.user.id;
    } else {
      if (!filter.$and) filter.$and = [];
      filter.$and.push({
        $or: [
          { listingType: 'sell' },
          { listingType: 'donate', designatedNgo: req.user.id }
        ]
      });
    }

    if (mainCategory) filter.mainCategory = mainCategory;
    if (subCategory) filter.subCategory = subCategory;
    if (condition) filter.condition = condition;
    if (city) filter["location.city"] = { $regex: new RegExp(city.trim(), "i") };
    if (seller) filter.seller = seller;
    if (keyword) {
      const searchRegex = new RegExp(keyword.trim(), "i");
      filter.$or = [
        { title: { $regex: searchRegex } },
        { description: { $regex: searchRegex } },
        { mainCategory: { $regex: searchRegex } },
        { subCategory: { $regex: searchRegex } }
      ];
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    let sortOption = { isFeatured: -1, createdAt: -1 };
    if (sort === 'price_asc') sortOption = { isFeatured: -1, price: 1 };
    else if (sort === 'price_desc') sortOption = { isFeatured: -1, price: -1 };

    const products = await Product.find(filter)
      .populate("seller", "name email avatar createdAt location phone showPhone")
      .sort(sortOption);

    filterSellerPhones(products, req.user?.id);

    res.status(200).json({
      success: true,
      results: products.length,
      products
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Filter failed"
    });

  }
};


// GET /products?page=2&limit=12
exports.getProductsPaginated = async (req, res) => {
  try {

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const filter = { status: "available" };
    const isApprovedNgo = await checkApprovedNgo(req.user);

    // Only approved NGOs can see donation items, and specifically those designated to them
    if (!isApprovedNgo) {
      filter.listingType = 'sell';
    } else {
      if (!filter.$and) filter.$and = [];
      filter.$and.push({
        $or: [
          { listingType: 'sell' },
          { listingType: 'donate', designatedNgo: req.user.id }
        ]
      });
    }

    const products = await Product.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .populate("seller", "name email avatar createdAt location phone showPhone")
      .skip(skip)
      .limit(limit);

    filterSellerPhones(products, req.user?.id);

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      page,
      totalPages: Math.ceil(total / limit),
      products
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Pagination error"
    });

  }
};

exports.getTrendingProducts = async (req, res) => {
  try {
    const filter = { status: "available" };
    const isApprovedNgo = await checkApprovedNgo(req.user);

    // Only approved NGOs can see donation items, and specifically those designated to them
    if (!isApprovedNgo) {
      filter.listingType = 'sell';
    } else {
      if (!filter.$and) filter.$and = [];
      filter.$and.push({
        $or: [
          { listingType: 'sell' },
          { listingType: 'donate', designatedNgo: req.user.id }
        ]
      });
    }

    const products = await Product.find(filter)
      .sort({ isFeatured: -1, views: -1 })
      .populate("seller", "name email avatar createdAt location phone showPhone")
      .limit(10);

    filterSellerPhones(products, req.user?.id);

    res.status(200).json({
      success: true,
      products
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Failed to get trending products"
    });

  }
};

exports.toggleProductStatus = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (product.seller.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    // Toggle between available (active) and inactive
    product.status = product.status === "inactive" ? "available" : "inactive";
    await product.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: `Product is now ${product.status === "available" ? "active" : "inactive"}`,
      status: product.status,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
exports.getIncomingDonations = async (req, res) => {
  try {
    const isApprovedNgo = await checkApprovedNgo(req.user);
    if (!isApprovedNgo) {
      return res.status(403).json({ success: false, message: "NGO account is not approved yet" });
    }

    const products = await Product.find({
      listingType: 'donate',
      designatedNgo: req.user.id
    })
      .sort({ createdAt: -1 })
      .populate("seller", "name email avatar createdAt location phone showPhone");

    filterSellerPhones(products, req.user?.id);

    res.status(200).json({
      success: true,
      products
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.acceptDonation = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || product.listingType !== 'donate') {
      return res.status(404).json({ success: false, message: "Donation not found" });
    }
    
    // Check if the current NGO is either the designated NGO OR if it's public (no designated NGO)
    if (product.designatedNgo && product.designatedNgo.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized for this donation" });
    }

    product.status = 'accepted';
    // If it was public, claiming it assigns it to this NGO
    if (!product.designatedNgo) {
      product.designatedNgo = req.user.id;
    }

    await product.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, message: "Donation accepted", product });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.rejectDonation = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || product.listingType !== 'donate') {
      return res.status(404).json({ success: false, message: "Donation not found" });
    }
    
    if (product.designatedNgo && product.designatedNgo.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized for this donation" });
    }

    product.status = 'rejected';
    // We could save a rejection reason if we added a field to the schema, but just updating status for now.
    
    await product.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, message: "Donation rejected", product });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.updateNgoStatus = async (req, res) => {
  try {
    const { status } = req.body; // e.g. 'reserved', 'sold', 'received', 'collected'
    const product = await Product.findById(req.params.id);
    if (!product || product.listingType !== 'donate') {
      return res.status(404).json({ success: false, message: "Donation not found" });
    }

    if (product.designatedNgo && product.designatedNgo.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized for this donation" });
    }

    product.status = status;
    if (!product.designatedNgo) {
      product.designatedNgo = req.user.id;
    }

    await product.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, message: "Donation status updated", product });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

