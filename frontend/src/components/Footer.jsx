import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Truck, Clock, RefreshCw } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#100806] border-t border-slate-800/80 mt-20 text-slate-400 text-xs">
      {/* Features Bar */}
      <div className="border-b border-slate-800/60 py-8">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h5 className="text-white font-semibold text-sm">Superfast Delivery</h5>
              <p className="text-[11px] text-slate-500">Fresh to your doorstep in hours</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h5 className="text-white font-semibold text-sm">100% Quality Assured</h5>
              <p className="text-[11px] text-slate-500">Strict hygiene & fresh picks</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h5 className="text-white font-semibold text-sm">Live Order Tracking</h5>
              <p className="text-[11px] text-slate-500">Real-time status updates</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center flex-shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h5 className="text-white font-semibold text-sm">Hassle-Free Returns</h5>
              <p className="text-[11px] text-slate-500">No questions asked refund</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center md:items-start gap-1">
          <Link to="/" className="flex items-center gap-2 font-bold text-white text-base">
            <img
              src="/martpulse-logo.png"
              alt=""
              aria-hidden="true"
              className="w-8 h-8 rounded-lg object-cover"
            />
            <span className="text-amber-400">MartPulse</span>
          </Link>
          <p className="text-slate-500 text-[11px]">Your neighbourhood smart e-commerce mart.</p>
        </div>

        <div className="flex items-center gap-6 text-slate-400">
          <Link to="/" className="hover:text-amber-400 transition-colors">
            Shop Catalog
          </Link>
          <Link to="/orders" className="hover:text-amber-400 transition-colors">
            Track Orders
          </Link>
          <Link to="/wishlist" className="hover:text-amber-400 transition-colors">
            Wishlist
          </Link>
          <Link to="/profile" className="hover:text-amber-400 transition-colors">
            Account Profile
          </Link>
        </div>

        <p className="text-slate-500 text-[11px]">
          &copy; {new Date().getFullYear()} MartPulse. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
