const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/auth");
const buildOrderTracking = require("../utils/orderTracking");

// Create new order
router.post("/", protect, async (req, res) => {
  const reservedItems = [];

  try {
    const { items, shippingAddress, paymentMethod, couponApplied, discountAmount } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "No items in order." });
    }
    const addressFields = ["fullName", "phone", "street", "city", "state", "postalCode"];
    if (
      !shippingAddress ||
      addressFields.some((field) => typeof shippingAddress[field] !== "string" || !shippingAddress[field].trim())
    ) {
      return res.status(400).json({ message: "Valid shipping address is required." });
    }

    const selectedPaymentMethod = paymentMethod || "UPI";
    if (!["Card", "UPI", "Cash on Delivery"].includes(selectedPaymentMethod)) {
      return res.status(400).json({ message: "Please choose a valid payment method." });
    }

    const quantities = new Map();
    for (const item of items) {
      const productId = String(item?.product || "");
      const quantity = Number(item?.quantity);
      if (!mongoose.Types.ObjectId.isValid(productId) || !Number.isSafeInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: "Each order item must have a valid product and quantity." });
      }

      const combinedQuantity = (quantities.get(productId) || 0) + quantity;
      if (!Number.isSafeInteger(combinedQuantity)) {
        return res.status(400).json({ message: "Order item quantity is too large." });
      }
      quantities.set(productId, combinedQuantity);
    }

    const productIds = [...quantities.keys()];
    const products = await Product.find({ _id: { $in: productIds } });
    if (products.length !== productIds.length) {
      return res.status(409).json({ message: "One or more products are no longer available." });
    }

    const productById = new Map(products.map((product) => [product._id.toString(), product]));
    const orderItems = productIds.map((productId) => {
      const product = productById.get(productId);
      return {
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: quantities.get(productId),
        unit: product.unit,
        image: product.image
      };
    });

    const itemsPrice = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingPrice = itemsPrice > 500 ? 0 : 40;
    const requestedDiscount = Number(discountAmount ?? 0);
    if (!Number.isFinite(requestedDiscount) || requestedDiscount < 0) {
      return res.status(400).json({ message: "Discount amount must be a non-negative number." });
    }
    const finalDiscount = Math.min(requestedDiscount, itemsPrice + shippingPrice);
    const totalPrice = Math.max(0, itemsPrice + shippingPrice - finalDiscount);

    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 2);

    for (const item of orderItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        const currentProduct = await Product.findById(item.product).select("name stock").lean();
        const error = new Error(
          currentProduct
            ? currentProduct.stock === 0
              ? `${currentProduct.name} is out of stock.`
              : `Only ${currentProduct.stock} units of ${currentProduct.name} are available.`
            : `${item.name} is no longer available.`
        );
        error.statusCode = 409;
        throw error;
      }

      reservedItems.push({ product: item.product, quantity: item.quantity });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod: selectedPaymentMethod,
      paymentStatus: selectedPaymentMethod === "Cash on Delivery" ? "Pending" : "Paid",
      itemsPrice,
      shippingPrice,
      discountAmount: finalDiscount,
      couponApplied: couponApplied || null,
      totalPrice,
      orderStatus: "Placed",
      statusTimeline: [
        {
          status: "Placed",
          timestamp: new Date(),
          note: "Order has been received and confirmed."
        }
      ],
      estimatedDelivery,
      tracking: buildOrderTracking(shippingAddress)
    });

    res.status(201).json(order);
  } catch (err) {
    if (reservedItems.length) {
      try {
        for (const reserved of reservedItems.reverse()) {
          const result = await Product.updateOne({ _id: reserved.product }, { $inc: { stock: reserved.quantity } });
          if (result.matchedCount !== 1) {
            throw new Error("A reserved product could not be restored.");
          }
        }
      } catch (rollbackError) {
        console.error("Order inventory rollback failed:", rollbackError);
        return res.status(500).json({ message: "Order failed and inventory recovery needs attention." });
      }
    }
    if (err.statusCode === 409) {
      return res.status(409).json({ message: err.message });
    }
    console.error("Order creation error:", err);
    res.status(500).json({ message: "Failed to place order." });
  }
});

// Get logged-in user's orders
router.get("/myorders", protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to retrieve orders." });
  }
});

// Get single order by ID
router.get("/:id", protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    // Ensure user owns this order or is admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized to view this order." });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch order details." });
  }
});

// Admin: Update order status & timeline
router.put("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status, note } = req.body;
    if (!["Placed", "Processing", "Shipped", "Delivered", "Cancelled"].includes(status)) {
      return res.status(400).json({ message: "Please choose a valid order status." });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });

    const trackingUpdatedAt = new Date();
    order.orderStatus = status;
    order.statusTimeline.push({
      status,
      timestamp: trackingUpdatedAt,
      note: note || `Order updated to ${status}.`
    });
    order.tracking = buildOrderTracking(order.shippingAddress, trackingUpdatedAt);

    if (status === "Delivered" && order.paymentMethod === "Cash on Delivery") {
      order.paymentStatus = "Paid";
    }

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Failed to update order status." });
  }
});

module.exports = router;
