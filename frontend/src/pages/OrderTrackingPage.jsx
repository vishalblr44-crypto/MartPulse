import React, { useState, useEffect } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  Truck,
  Package,
  Home,
  ArrowLeft,
  AlertCircle,
  Sparkles,
  MapPin,
  Loader2,
  ExternalLink
} from "lucide-react";
import { api } from "../services/api";

export default function OrderTrackingPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const justPlaced = location.state?.justPlaced;

  useEffect(() => {
    api.orders
      .getById(id)
      .then((data) => setOrder(data))
      .catch((err) => console.error("Error fetching order:", err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
        <p className="text-sm">Retrieving real-time order tracking data...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center bg-[#1a100e] rounded-2xl border border-slate-800">
        <h2 className="text-xl font-bold text-white mb-2">Order Not Found</h2>
        <p className="text-sm text-slate-400 mb-6">We couldn't locate this order in our system.</p>
        <Link to="/orders" className="px-5 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs">
          View All Orders
        </Link>
      </div>
    );
  }

  const deliveryAddress =
    order.tracking?.destinationAddress ||
    [order.shippingAddress?.street, order.shippingAddress?.city, order.shippingAddress?.state, order.shippingAddress?.postalCode]
      .filter(Boolean)
      .join(", ");
  const encodedDeliveryAddress = encodeURIComponent(deliveryAddress);
  const mapEmbedUrl =
    order.tracking?.mapEmbedUrl || `https://maps.google.com/maps?q=${encodedDeliveryAddress}&output=embed`;
  const directionsUrl =
    order.tracking?.directionsUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodedDeliveryAddress}`;

  const steps = [
    { key: "Placed", label: "Order Placed", icon: CheckCircle2, desc: "Order received & payment confirmed" },
    { key: "Processing", label: "Packed & Ready", icon: Package, desc: "Items packed at MartPulse hub" },
    { key: "Shipped", label: "Out for Delivery", icon: Truck, desc: "Dispatched with courier partner" },
    { key: "Delivered", label: "Delivered", icon: Home, desc: "Handed over safely to recipient" }
  ];

  const statusOrder = ["Placed", "Processing", "Shipped", "Delivered"];
  const currentStepIndex = statusOrder.indexOf(order.orderStatus);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        to="/orders"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Orders
      </Link>

      {/* Celebratory banner if just placed */}
      {justPlaced && (
        <div className="bg-gradient-to-r from-emerald-950/60 to-emerald-900/30 border border-emerald-500/40 p-5 rounded-3xl flex items-center gap-4 text-emerald-300">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Order Successfully Placed!</h3>
            <p className="text-xs text-emerald-300/90 mt-0.5">
              Thank you for shopping at MartPulse. We're getting your items packed!
            </p>
          </div>
        </div>
      )}

      {/* Tracking Card */}
      <div className="bg-[#1a100e] border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-8 shadow-xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <span className="text-xs font-mono text-slate-400">Order Ref: #{order._id}</span>
            <h1 className="text-2xl font-bold text-white mt-1">Live Delivery Tracker</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { dateStyle: "long" })}
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 block">Estimated Delivery</span>
            <span className="text-base font-bold text-amber-400">
              {order.estimatedDelivery
                ? new Date(order.estimatedDelivery).toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" })
                : "Within 48 hours"}
            </span>
          </div>
        </div>

        {/* 4-Stage Stepper Progress Bar */}
        <div className="relative">
          {/* Connector Line */}
          <div className="absolute top-5 left-6 right-6 h-1 bg-slate-800 hidden sm:block">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-700"
              style={{
                width: `${Math.max(0, (currentStepIndex / (steps.length - 1)) * 100)}%`
              }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 sm:gap-2 relative z-10">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isCompleted = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;

              return (
                <div key={step.key} className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm transition-all flex-shrink-0 ${
                      isCompleted
                        ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25"
                        : "bg-slate-900 border border-slate-800 text-slate-500"
                    } ${isCurrent ? "ring-4 ring-amber-500/20" : ""}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className={`text-xs font-bold ${isCompleted ? "text-white" : "text-slate-500"}`}>
                      {step.label}
                    </h4>
                    <p className="text-[10px] text-slate-400 max-w-[140px] sm:mx-auto mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Timeline Updates */}
        <div className="bg-slate-900/60 rounded-2xl p-5 border border-slate-800/80 space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Status Log</h3>
          <div className="space-y-3">
            {order.statusTimeline?.map((t, i) => (
              <div key={i} className="flex items-start gap-3 text-xs">
                <span className="w-2 h-2 rounded-full bg-amber-400 mt-1 flex-shrink-0" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{t.status}</span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(t.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px] mt-0.5">{t.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <section className="bg-slate-900/50 rounded-2xl p-5 border border-slate-800/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">Delivery Location</h3>
              <p className="text-xs text-slate-400 mt-1">{deliveryAddress}</p>
            </div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors"
            >
              Open directions
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <iframe
            src={mapEmbedUrl}
            title="Google Maps delivery location"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-72 sm:h-96 rounded-xl border border-slate-700"
          />
          <p className="text-[11px] text-slate-500">
            The map shows your delivery destination. Live courier location is not available.
          </p>
          {order.tracking?.lastUpdatedAt && (
            <p className="text-[11px] text-slate-500">
              Tracking details updated{" "}
              {new Date(order.tracking.lastUpdatedAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short"
              })}
            </p>
          )}
        </section>

        {/* Shipping Address & Order Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
          {/* Address */}
          <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
              <MapPin className="w-4 h-4" /> Shipping Destination
            </div>
            <p className="text-xs font-semibold text-white">{order.shippingAddress?.fullName}</p>
            <p className="text-xs text-slate-400">
              {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state} -{" "}
              {order.shippingAddress?.postalCode}
            </p>
            <p className="text-xs text-slate-400">Phone: {order.shippingAddress?.phone}</p>
          </div>

          {/* Payment & Total */}
          <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Payment Mode</span>
              <span className="text-white font-medium">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Payment Status</span>
              <span className="text-emerald-400 font-bold">{order.paymentStatus}</span>
            </div>
            {order.couponApplied && (
              <div className="flex justify-between text-emerald-400">
                <span>Coupon Applied</span>
                <span>{order.couponApplied} (-₹{order.discountAmount})</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-slate-800">
              <span>Total Paid</span>
              <span className="text-amber-400">₹{order.totalPrice}</span>
            </div>
          </div>
        </div>

        {/* Items in this order */}
        <div className="space-y-3 pt-2">
          <h3 className="text-sm font-bold text-white">Items in this package ({order.items.length})</h3>
          <div className="space-y-2">
            {order.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-slate-800 text-xs"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-10 h-10 rounded-lg object-cover bg-slate-800 border border-slate-700"
                  />
                  <div>
                    <h5 className="font-semibold text-slate-200">{item.name}</h5>
                    <span className="text-[10px] text-slate-400">Qty: {item.quantity} · {item.unit}</span>
                  </div>
                </div>
                <span className="font-bold text-white">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
