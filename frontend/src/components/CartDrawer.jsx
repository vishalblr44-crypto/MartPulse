import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Trash2, Plus, Minus, ArrowRight, Tag, ShoppingBag, Sparkles } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function CartDrawer() {
  const {
    cartItems,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    shippingPrice,
    discountAmount,
    totalPrice,
    appliedCoupon,
    applyCouponCode,
    removeCoupon
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponError("");
    try {
      await applyCouponCode(couponInput);
      setCouponInput("");
    } catch (err) {
      setCouponError(err.message || "Failed to apply coupon.");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleCheckout = () => {
    setIsDrawerOpen(false);
    navigate("/checkout");
  };

  const freeDeliveryThreshold = 500;
  const freeDeliveryLeft = Math.max(0, freeDeliveryThreshold - subtotal);
  const progressPercent = Math.min(100, (subtotal / freeDeliveryThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
        onClick={() => setIsDrawerOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#1a100e] border-l border-slate-800 shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-bold text-white">Your Shopping Cart</h2>
              <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-semibold">
                {cartItems.reduce((s, i) => s + i.quantity, 0)} items
              </span>
            </div>
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Tracker */}
          <div className="bg-slate-900/80 px-5 py-3 border-b border-slate-800/80">
            {freeDeliveryLeft > 0 ? (
              <p className="text-xs text-slate-300">
                Add <span className="font-bold text-amber-400">₹{freeDeliveryLeft}</span> more for{" "}
                <span className="text-emerald-400 font-semibold">FREE Delivery</span>!
              </p>
            ) : (
              <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Congratulations! You unlocked FREE Delivery.
              </p>
            )}
            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 to-emerald-400 h-1.5 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-12">
                <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center text-3xl mb-3 border border-slate-800">
                  🛍️
                </div>
                <h3 className="text-base font-semibold text-slate-200">Your cart is empty</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-[220px]">
                  Explore our fresh vegetables, fruits, groceries and daily mart essentials.
                </p>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-all"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div
                  key={item.product || item._id}
                  className="flex gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 items-center justify-between"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-lg object-cover bg-slate-800 border border-slate-700/50 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 pr-2">
                    <h4 className="text-sm font-semibold text-slate-100 truncate">{item.name}</h4>
                    <p className="text-xs text-slate-400">
                      ₹{item.price} <span className="text-[10px]">/ {item.unit}</span>
                    </p>
                    {Number.isFinite(Number(item.stock)) && (
                      <p className={`text-[10px] mt-1 ${item.stock === 0 ? "text-rose-400" : "text-slate-500"}`}>
                        {item.stock === 0 ? "Out of stock" : `${item.stock} available`}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center border border-slate-700 rounded-lg overflow-hidden bg-slate-950">
                        <button
                          onClick={() => updateQuantity(item.product || item._id, item.quantity - 1)}
                          className="px-2 py-0.5 text-slate-300 hover:text-white hover:bg-slate-800"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-semibold text-white">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product || item._id, item.quantity + 1)}
                          disabled={Number.isFinite(Number(item.stock)) && item.quantity >= item.stock}
                          className="px-2 py-0.5 text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
                          title="Maximum available quantity reached"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-xs font-bold text-amber-400">₹{item.price * item.quantity}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product || item._id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Summary */}
          {cartItems.length > 0 && (
            <div className="p-5 border-t border-slate-800 bg-slate-900/90 space-y-3">
              {/* Coupon Code Section */}
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-emerald-950/40 border border-emerald-600/40 px-3 py-2 rounded-xl text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Coupon: {appliedCoupon.code}</span>
                    <span className="text-white font-bold">(-₹{appliedCoupon.discount})</span>
                  </div>
                  <button onClick={removeCoupon} className="text-rose-400 hover:underline text-[11px] font-semibold">
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon (e.g. WELCOME20)"
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 uppercase font-mono"
                  />
                  <button
                    type="submit"
                    disabled={couponLoading}
                    className="bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold px-3 py-1.5 rounded-xl border border-amber-500/30 transition-all"
                  >
                    {couponLoading ? "..." : "Apply"}
                  </button>
                </form>
              )}
              {couponError && <p className="text-[11px] text-rose-400">{couponError}</p>}

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-slate-400 pt-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-slate-200 font-medium">₹{subtotal}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className={shippingPrice === 0 ? "text-emerald-400 font-medium" : "text-slate-200"}>
                    {shippingPrice === 0 ? "FREE" : `₹${shippingPrice}`}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-slate-800">
                  <span>Total Payable</span>
                  <span className="text-amber-400">₹{totalPrice}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <button
                onClick={handleCheckout}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={clearCart}
                className="w-full text-center text-[11px] text-slate-500 hover:text-slate-300 transition-colors"
              >
                Clear entire cart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
