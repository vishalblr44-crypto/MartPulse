const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: "" },
    discountPercent: { type: Number, min: 1, max: 90 },
    discountAmount: { type: Number, min: 0 },
    minOrder: { type: Number, default: 0 },
    maxDiscount: { type: Number, default: 500 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Coupon", couponSchema);
