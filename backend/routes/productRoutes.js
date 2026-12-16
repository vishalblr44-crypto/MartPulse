const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const Review = require("../models/Review");
const { protect, adminOnly } = require("../middleware/auth");

// Get all products with filtering, search, and sorting
router.get("/", async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, sort } = req.query;
    let query = {};

    if (category && category !== "All Products") {
      query.category = category;
    }

    if (search) {
      const q = search.trim();
      query.$or = [
        { name: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } }
      ];
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    let sortOption = {};
    if (sort === "price-asc") sortOption.price = 1;
    else if (sort === "price-desc") sortOption.price = -1;
    else if (sort === "rating") sortOption.rating = -1;
    else if (sort === "newest") sortOption.createdAt = -1;
    else sortOption.createdAt = -1;

    const products = await Product.find(query).sort(sortOption);
    res.json(products);
  } catch (err) {
    console.error("Products fetch error:", err);
    res.status(500).json({ message: "Failed to load products." });
  }
});

// Get category list
router.get("/categories", async (req, res) => {
  try {
    const categories = await Product.distinct("category");
    res.json(["All Products", ...categories]);
  } catch (err) {
    res.status(500).json({ message: "Failed to load categories." });
  }
});

// Get single product with reviews
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 });
    res.json({ ...product.toObject(), reviews });
  } catch (err) {
    // If invalid object id, try finding by legacyId
    try {
      const product = await Product.findOne({ legacyId: req.params.id });
      if (!product) return res.status(404).json({ message: "Product not found." });
      const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 });
      return res.json({ ...product.toObject(), reviews });
    } catch {
      res.status(404).json({ message: "Product not found." });
    }
  }
});

// Add review for product
router.post("/:id/reviews", protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ message: "Rating and review comment are required." });
    }

    let product = await Product.findById(req.params.id);
    if (!product) {
      product = await Product.findOne({ legacyId: req.params.id });
    }
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    // Check if user already reviewed
    const alreadyReviewed = await Review.findOne({ product: product._id, user: req.user._id });
    if (alreadyReviewed) {
      return res.status(400).json({ message: "You have already reviewed this product." });
    }

    const review = await Review.create({
      product: product._id,
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment: comment.trim()
    });

    // Update product rating aggregate
    const allReviews = await Review.find({ product: product._id });
    product.numReviews = allReviews.length;
    const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    product.rating = Math.round(avg * 10) / 10;
    await product.save();

    res.status(201).json(review);
  } catch (err) {
    console.error("Add review error:", err);
    res.status(500).json({ message: "Failed to post review." });
  }
});

// Admin: Create product
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { name, category, price, originalPrice, unit, emoji, description, tag, image, stock } = req.body;
    if (!name || !category || !price || !unit || !image) {
      return res.status(400).json({ message: "Name, category, price, unit and image are required." });
    }
    const initialStock = stock === undefined || stock === null ? 50 : Number(stock);
    if (!Number.isInteger(initialStock) || initialStock < 0) {
      return res.status(400).json({ message: "Stock must be a non-negative whole number." });
    }

    const product = await Product.create({
      name,
      category,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : Number(price) * 1.15,
      unit,
      emoji: emoji || "🛍️",
      description: description || "",
      tag: tag || "Fresh pick",
      image,
      stock: initialStock
    });

    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: "Failed to create product." });
  }
});

// Admin: Update product
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });

    Object.assign(product, req.body);
    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Failed to update product." });
  }
});

// Admin: Delete product
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    await Review.deleteMany({ product: product._id });
    res.json({ message: "Product deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete product." });
  }
});

module.exports = router;
