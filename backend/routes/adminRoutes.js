const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

// Dashboard summary stats
router.get("/stats", protect, adminOnly, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalUsers = await User.countDocuments();

    const orders = await Order.find();
    const totalRevenue = orders.reduce((sum, o) => (o.paymentStatus === "Paid" ? sum + o.totalPrice : sum), 0);

    const pendingOrders = await Order.countDocuments({ orderStatus: { $in: ["Placed", "Processing"] } });
    const deliveredOrders = await Order.countDocuments({ orderStatus: "Delivered" });
    const lowStockProducts = await Product.find({ stock: { $lte: 10 } }).limit(5);

    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("user", "name email");

    res.json({
      totalRevenue,
      totalOrders,
      totalProducts,
      totalUsers,
      pendingOrders,
      deliveredOrders,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      recentOrders
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ message: "Failed to fetch dashboard stats." });
  }
});

// Admin: Get all orders
router.get("/orders", protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};
    if (status && status !== "All") {
      query.orderStatus = status;
    }

    const orders = await Order.find(query).sort({ createdAt: -1 }).populate("user", "name email");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to load orders." });
  }
});

module.exports = router;
