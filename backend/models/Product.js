const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    legacyId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        "Vegetables",
        "Groceries",
        "Daily Essentials",
        "Clothing",
        "Toys",
        "Dairy",
        "Beverages",
        "Snacks",
        "Bakery",
        "Frozen Foods",
        "Pet Supplies",
        "Stationery"
      ]
    },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    unit: { type: String, required: true },
    emoji: { type: String, default: "🛍️" },
    description: { type: String, default: "" },
    tag: { type: String, default: "Everyday favourite" },
    image: { type: String, required: true },
    stock: { type: Number, default: 45, min: 0 },
    rating: { type: Number, default: 4.6, min: 1, max: 5 },
    numReviews: { type: Number, default: 12 },
    isFeatured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
