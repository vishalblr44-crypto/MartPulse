const express = require("express");
const router = express.Router();
const Coupon = require("../models/Coupon");
const { protect, adminOnly } = require("../middleware/auth");

// List active coupons available for shoppers
router.get("/", async (req, res) => {
  try {
    const coupons = await Coupon.find({ isActive: true }).select("-__v");
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch coupons." });
  }
});

// Validate & apply coupon
router.post("/apply", protect, async (req, res) => {
  try {
    const { code, cartTotal } = req.body;
    if (!code) {
      return res.status(400).json({ message: "Coupon code is required." });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim(), isActive: true });
    if (!coupon) {
      return res.status(404).json({ message: "Invalid or expired coupon code." });
    }

    if (coupon.minOrder && cartTotal < coupon.minOrder) {
      return res.status(400).json({
        message: `This coupon requires a minimum cart total of ₹${coupon.minOrder}.`
      });
    }

    let discount = 0;
    if (coupon.discountPercent) {
      discount = Math.round((cartTotal * coupon.discountPercent) / 100);
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else if (coupon.discountAmount) {
      discount = coupon.discountAmount;
    }

    res.json({
      valid: true,
      code: coupon.code,
      discount,
      message: `Coupon ${coupon.code} applied successfully! You saved ₹${discount}.`
    });
  } catch (err) {
    res.status(500).json({ message: "Error validating coupon." });
  }
});

// Admin: Add new coupon
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { code, description, discountPercent, discountAmount, minOrder, maxDiscount } = req.body;
    const existing = await Coupon.findOne({ code: code.toUpperCase().trim() });
    if (existing) {
      return res.status(400).json({ message: "A coupon with this code already exists." });
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase().trim(),
      description,
      discountPercent: discountPercent ? Number(discountPercent) : undefined,
      discountAmount: discountAmount ? Number(discountAmount) : undefined,
      minOrder: Number(minOrder) || 0,
      maxDiscount: Number(maxDiscount) || 500
    });

    res.status(201).json(coupon);
  } catch (err) {
    res.status(500).json({ message: "Failed to create coupon." });
  }
});

module.exports = router;
