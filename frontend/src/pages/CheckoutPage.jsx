import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { CheckCircle2, ShieldCheck, MapPin, CreditCard, Banknote, QrCode, ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cartItems, subtotal, shippingPrice, discountAmount, totalPrice, appliedCoupon, clearCart } = useCart();
  const { user, isAuthenticated, addAddress } = useAuth();

  const [shippingAddress, setShippingAddress] = useState(() => {
    if (user?.addresses?.length > 0) {
      const def = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      return { ...def };
    }
    return {
      fullName: user?.name || "",
      phone: "",
      street: "",
      city: "Bengaluru",
      state: "Karnataka",
      postalCode: ""
    };
  });

  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [upiId, setUpiId] = useState("vishal@oksbi");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (cartItems.length === 0) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center bg-[#1a100e] rounded-3xl border border-slate-800">
        <h2 className="text-xl font-bold text-white mb-2">Your Cart is Empty</h2>
        <p className="text-xs text-slate-400 mb-6">You have no items in your cart to checkout.</p>
        <Link to="/" className="px-5 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs">
          Browse Products
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert("Please log in to complete your checkout.");
      navigate("/login");
      return;
    }

    if (!shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.street || !shippingAddress.postalCode) {
      setError("Please fill out all delivery address fields.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      // Save address if new
      if (!user?.addresses?.some((a) => a.street === shippingAddress.street)) {
        try {
          await addAddress(shippingAddress);
        } catch (e) {
          console.log("Address auto-save note:", e);
        }
      }

      const orderPayload = {
        items: cartItems.map((item) => ({
          product: item.product || item._id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          unit: item.unit,
          image: item.image
        })),
        shippingAddress,
        paymentMethod,
        couponApplied: appliedCoupon?.code || null,
        discountAmount
      };

      const createdOrder = await api.orders.create(orderPayload);
      clearCart();
      navigate(`/orders/${createdOrder._id}/track`, { state: { justPlaced: true } });
    } catch (err) {
      console.error("Order submission error:", err);
      setError(err.message || "Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Continue Shopping
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Checkout & Delivery</h1>
          <p className="text-xs text-slate-400 mt-1">Review your address, payment option, and confirm your order.</p>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Address & Payment */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <div className="bg-[#1a100e] border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-800">
              <MapPin className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold text-white">1. Delivery Address</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Full Recipient Name</label>
                <input
                  type="text"
                  value={shippingAddress.fullName}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                  placeholder="e.g. Vishal Gowda"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Phone Number</label>
                <input
                  type="tel"
                  value={shippingAddress.phone}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                  placeholder="e.g. +91 98450 12345"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-400 mb-1 font-medium">House / Street / Apartment</label>
                <input
                  type="text"
                  value={shippingAddress.street}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                  placeholder="Flat 402, Green Orchid Residency, 5th Main"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">City</label>
                <input
                  type="text"
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                  placeholder="Bengaluru"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">PIN Code</label>
                <input
                  type="text"
                  value={shippingAddress.postalCode}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                  placeholder="560001"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-[#1a100e] border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-800">
              <CreditCard className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-bold text-white">2. Payment Method</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("UPI")}
                className={`p-4 rounded-2xl border text-left flex flex-col justify-between gap-3 transition-all ${
                  paymentMethod === "UPI"
                    ? "bg-amber-500/10 border-amber-500 text-white"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                }`}
              >
                <QrCode className="w-6 h-6 text-amber-400" />
                <div>
                  <h4 className="font-bold text-sm text-white">Instant UPI</h4>
                  <p className="text-[11px] text-slate-400">GPay, PhonePe, Paytm</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("Card")}
                className={`p-4 rounded-2xl border text-left flex flex-col justify-between gap-3 transition-all ${
                  paymentMethod === "Card"
                    ? "bg-amber-500/10 border-amber-500 text-white"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                }`}
              >
                <CreditCard className="w-6 h-6 text-emerald-400" />
                <div>
                  <h4 className="font-bold text-sm text-white">Credit / Debit Card</h4>
                  <p className="text-[11px] text-slate-400">Visa, Mastercard, RuPay</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("Cash on Delivery")}
                className={`p-4 rounded-2xl border text-left flex flex-col justify-between gap-3 transition-all ${
                  paymentMethod === "Cash on Delivery"
                    ? "bg-amber-500/10 border-amber-500 text-white"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                }`}
              >
                <Banknote className="w-6 h-6 text-sky-400" />
                <div>
                  <h4 className="font-bold text-sm text-white">Cash on Delivery</h4>
                  <p className="text-[11px] text-slate-400">Pay when delivered</p>
                </div>
              </button>
            </div>

            {paymentMethod === "UPI" && (
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                <label className="text-slate-400 block font-medium">Simulated UPI ID / VPA</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-xs"
                />
                <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Auto-verified sandbox payment gateway ready
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Order Summary & Place Order */}
        <div className="space-y-6">
          <div className="bg-[#1a100e] border border-slate-800 rounded-3xl p-6 space-y-5 sticky top-24">
            <h3 className="text-base font-bold text-white pb-3 border-b border-slate-800">Order Summary</h3>

            {/* Items list preview */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div key={item.product || item._id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-medium">{item.quantity}x</span>
                    <span className="text-slate-200 truncate max-w-[150px]">{item.name}</span>
                  </div>
                  <span className="font-bold text-white">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-800 pt-3 space-y-2 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-slate-200 font-medium">₹{subtotal}</span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between text-emerald-400 font-medium">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping / Delivery</span>
                <span className={shippingPrice === 0 ? "text-emerald-400 font-medium" : "text-slate-200"}>
                  {shippingPrice === 0 ? "FREE" : `₹${shippingPrice}`}
                </span>
              </div>

              <div className="border-t border-slate-800 pt-3 flex justify-between text-base font-bold text-white">
                <span>Total Amount</span>
                <span className="text-amber-400">₹{totalPrice}</span>
              </div>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-xl text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-xl shadow-amber-500/25 active:scale-[0.98] transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Place Order (₹{totalPrice})</span>
                </>
              )}
            </button>

            <div className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1 pt-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Safe & 256-bit encrypted simulated checkout</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
