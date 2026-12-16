import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, Clock, ChevronRight, CheckCircle, Truck, AlertCircle, Loader2 } from "lucide-react";
import { api } from "../services/api";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.orders
      .getMyOrders()
      .then((data) => setOrders(data))
      .catch((err) => console.error("Error loading orders:", err))
      .finally(() => setLoading(false));
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "Shipped":
        return "bg-sky-500/10 text-sky-400 border-sky-500/30";
      case "Processing":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "Cancelled":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      default:
        return "bg-slate-800 text-slate-300 border-slate-700";
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">My Orders & Purchases</h1>
          <p className="text-xs text-slate-400 mt-1">Review past orders and track current deliveries in real time.</p>
        </div>
      </div>

      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center text-slate-400 space-y-3">
          <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
          <p className="text-sm">Fetching your orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="py-20 text-center bg-[#1a100e] border border-slate-800 rounded-3xl p-8 space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-800/80 text-3xl mx-auto flex items-center justify-center">
            📦
          </div>
          <h3 className="text-lg font-bold text-white">No orders placed yet</h3>
          <p className="text-slate-400 text-xs max-w-sm mx-auto">
            Once you complete an order, you can track delivery progress and view receipt details right here.
          </p>
          <Link
            to="/"
            className="inline-block px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md shadow-amber-500/20"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-[#1a100e] border border-slate-800/90 rounded-2xl p-5 hover:border-slate-700 transition-all space-y-4"
            >
              {/* Order Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div>
                  <span className="text-xs font-mono text-slate-400">Order ID: #{order._id.slice(-8).toUpperCase()}</span>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(order.orderStatus)}`}>
                    ● {order.orderStatus}
                  </span>
                  <Link
                    to={`/orders/${order._id}/track`}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl text-xs font-bold transition-all"
                  >
                    <span>Track Order</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Order Items Preview */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 overflow-x-auto pb-1 max-w-lg">
                  {order.items.slice(0, 4).map((item, idx) => (
                    <div key={idx} className="relative flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover bg-slate-900 border border-slate-800"
                      />
                      <span className="absolute -top-1.5 -right-1.5 bg-slate-800 text-amber-400 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-slate-700">
                        {item.quantity}
                      </span>
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <span className="text-xs text-slate-500 font-medium">+{order.items.length - 4} more</span>
                  )}
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Total Amount</span>
                  <span className="text-base font-extrabold text-white">₹{order.totalPrice}</span>
                  <span className="text-[10px] text-slate-500 block">via {order.paymentMethod}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
