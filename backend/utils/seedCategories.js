const Category = require("../models/categoryModel");

const initialCategories = [
  { categoryId: 'cat_electronics', name: 'Electronics', icon: 'cpu' },
  { categoryId: 'cat_furniture', name: 'Furniture', icon: 'sofa' },
  { categoryId: 'cat_vehicles', name: 'Vehicles', icon: 'car' },
  { categoryId: 'cat_fashion', name: 'Fashion', icon: 'shirt' },
  { categoryId: 'cat_books', name: 'Books', icon: 'book' },
  { categoryId: 'cat_services', name: 'Services', icon: 'briefcase' },
  { categoryId: 'cat_home', name: 'Home & Kitchen', icon: 'home' },
  { categoryId: 'cat_sports', name: 'Sports', icon: 'dumbbell' },
  { categoryId: 'cat_mobiles', name: 'Mobiles & Accessories', icon: 'smartphone' },
  { categoryId: 'cat_clothes', name: 'Clothes & Shoes', icon: 'shirt' },
];

module.exports = async () => {
  try {
    const count = await Category.countDocuments();
    if (count === 0) {
      console.log("No categories found in MongoDB. Auto-seeding default categories...");
      await Category.insertMany(initialCategories);
      console.log(`✅ Successfully seeded ${initialCategories.length} default categories!`);
    }
  } catch (error) {
    console.error("❌ Failed to auto-seed categories:", error);
  }
};
