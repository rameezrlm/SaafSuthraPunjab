const Category = require("../models/categoryModel");
const Product = require("../models/productModel");

// Get all categories (Public)
// Includes listed product count for each category
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const count = await Product.countDocuments({
          mainCategory: cat.categoryId,
          status: "available",
        });
        return {
          _id: cat._id,
          categoryId: cat.categoryId,
          name: cat.name,
          icon: cat.icon,
          productCount: count,
          createdAt: cat.createdAt,
          updatedAt: cat.updatedAt,
        };
      })
    );

    res.status(200).json({
      success: true,
      categories: categoriesWithCount,
    });
  } catch (error) {
    console.error("Fetch Categories Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error: Failed to retrieve categories",
    });
  }
};

// Create a new category (Admin only)
exports.createCategory = async (req, res) => {
  try {
    const { name, icon, categoryId } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    // Auto-generate slug from name if not provided
    let finalCategoryId = categoryId;
    if (!finalCategoryId) {
      finalCategoryId = "cat_" + name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/(^_+|_+$)/g, ""); // strip leading/trailing underscores
    }

    // Check if category name or categoryId already exists
    const nameExists = await Category.findOne({ name: { $regex: new RegExp(`^${name.trim()}$`, "i") } });
    const idExists = await Category.findOne({ categoryId: finalCategoryId });

    if (nameExists || idExists) {
      return res.status(400).json({
        success: false,
        message: "Category with this name or ID already exists",
      });
    }

    const category = await Category.create({
      categoryId: finalCategoryId,
      name: name.trim(),
      icon: icon ? icon.trim() : "tag",
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    console.error("Create Category Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error: Failed to create category",
    });
  }
};

// Update an existing category (Admin only)
exports.updateCategory = async (req, res) => {
  try {
    const { name, icon } = req.body;
    const categoryId = req.params.id;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Check if updated name is already taken by another category
    const duplicate = await Category.findOne({
      _id: { $ne: categoryId },
      name: { $regex: new RegExp(`^${name.trim()}$`, "i") },
    });

    if (duplicate) {
      return res.status(400).json({
        success: false,
        message: "Category name already taken",
      });
    }

    category.name = name.trim();
    if (icon) category.icon = icon.trim();
    await category.save();

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    console.error("Update Category Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error: Failed to update category",
    });
  }
};

// Delete a category (Admin only)
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    await category.deleteOne();

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Delete Category Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error: Failed to delete category",
    });
  }
};
