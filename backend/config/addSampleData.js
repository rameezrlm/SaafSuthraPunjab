const mongoose = require("mongoose");
require("dotenv").config();

// MODELS
const User = require("../models/UserModel");
const Product = require("../models/productModel");
const Review = require("../models/reviewModel");
const Notification = require("../models/notificationModel");
const Ngo = require("../models/ngoModel");
const WishList = require("../models/wishListModel");

// CONNECT DB
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/relife")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

const random = (arr) => arr[Math.floor(Math.random() * arr.length)];

// REAL IMAGE POOL (MATCHING FRONTEND CATEGORY IDs)
const productImages = {
  cat_electronics: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8",
  cat_furniture: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85",
  cat_fashion: "https://images.unsplash.com/photo-1520975922284-9b4562c7d0f5",
  cat_books: "https://images.unsplash.com/photo-1512820790803-83ca734da794",
  cat_toys: "https://images.unsplash.com/photo-1601758123927-196b5e3a7c36"
};

const cities = ["Lahore", "Karachi", "Islamabad", "Peshawar", "Faisalabad"];
const categories = ["cat_electronics", "cat_furniture", "cat_fashion", "cat_books", "cat_toys"];
const conditions = ["New", "Like New", "Good", "Fair", "Used"];
const listingTypes = ["sell", "donate"];
const priorities = ["low", "medium", "high"];

async function seed() {
  try {
    console.log("Clearing old data...");

    await Promise.all([
      User.deleteMany(),
      Product.deleteMany(),
      Review.deleteMany(),
      Notification.deleteMany(),
      Ngo.deleteMany(),
      WishList.deleteMany()
    ]);

    // ================= USERS =================
    console.log("Creating users...");
    const users = [];

    for (let i = 1; i <= 15; i++) {
      const user = await User.create({
        name: `User ${i}`,
        email: `user${i}@mail.com`,
        password: "password123",
        phone: `923000000${i.toString().padStart(2, '0')}`,
        role: i === 1 ? "admin" : i % 5 === 0 ? "ngo" : "user",
        avatar: {
          public_id: "sample",
          url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e"
        }
      });
      users.push(user);
    }

    // ================= NGOs =================
    console.log("Creating NGOs...");

    const ngoUsers = users.filter((u) => u.role === "ngo");
    for (let i = 0; i < ngoUsers.length; i++) {
      await Ngo.create({
        user: ngoUsers[i]._id,
        organizationName: `Helping Hands ${i + 1}`,
        registrationNumber: `REG-${1000 + i}`,
        yearEstablished: 2010,
        ngoType: "Non-Profit",
        focusArea: "Community Welfare",
        website: "https://example.org",
        numberOfBeneficiaries: 500,
        organizationDescription: "A sample NGO for testing donations.",
        contactName: "NGO Manager",
        contactRole: "Head",
        contactPhone: "92311223344",
        contactEmail: `ngo${i}@mail.com`,
        addressLine1: "Central Street",
        city: random(cities),
        state: "Punjab",
        zipCode: "54000",
        country: "Pakistan",
        registrationCertificate: "certificate.pdf",
        verificationStatus: "approved",
        verifiedAt: new Date()
      });
    }

    // ================= PRODUCTS =================
    console.log("Creating products...");
    const products = [];

    const cityCoords = {
      Lahore: [31.5204, 74.3587],
      Karachi: [24.8607, 67.0011],
      Islamabad: [33.6844, 73.0479],
      Peshawar: [34.0151, 71.5249],
      Faisalabad: [31.4504, 73.1350],
    };

    for (let i = 1; i <= 30; i++) {
      const category = random(categories);
      const city = random(cities);
      const product = await Product.create({
        seller: random(users)._id,
        mainCategory: category,
        subCategory: "General",
        title: `Premium ${category.replace('cat_', '')} Item ${i}`,
        description: "This is a high-quality sample product for Relife marketplace testing.",
        price: Math.floor(Math.random() * 15000) + 500,
        listingType: random(listingTypes),
        condition: random(conditions),
        quantity: 1,
        location: {
          city: city,
          state: "Punjab",
          country: "Pakistan",
          coords: cityCoords[city]
        },
        images: [
          {
            public_id: `product_${i}`,
            url: productImages[category]
          }
        ],
        status: "available", // 🔥 IMPORTANT: MUST BE AVAILABLE TO SHOW ON FRONTEND
        views: Math.floor(Math.random() * 100)
      });
      products.push(product);
    }

    // ================= REVIEWS =================
    console.log("Creating unique reviews...");
    const usedCombos = new Set();
    for (let i = 0; i < 20; i++) {
      const user = random(users);
      const product = random(products);
      const combo = `${user._id}-${product._id}`;
      
      if (!usedCombos.has(combo)) {
        await Review.create({
          user: user._id,
          product: product._id,
          rating: Math.ceil(Math.random() * 5),
          comment: "Excellent condition and great experience!"
        });
        usedCombos.add(combo);
      }
    }

    // ================= NOTIFICATIONS =================
    console.log("Creating notifications...");
    for (let i = 0; i < 15; i++) {
      await Notification.create({
        recipient: random(users)._id,
        title: "Welcome to Relife!",
        message: "Your sample data has been successfully generated.",
        type: "SYSTEM_ALERT",
        priority: "medium"
      });
    }

    // ================= WISHLISTS =================
    console.log("Creating wishlists...");
    for (let i = 0; i < users.length; i++) {
      await WishList.create({
        user: users[i]._id,
        items: {
          product: random(products)._id
        }
      });
    }

    console.log("✅ All sample data inserted and live on frontend!");
    process.exit();
  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  }
}

seed();