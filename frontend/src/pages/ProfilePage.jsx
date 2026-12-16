import React, { useState } from "react";
import { Link } from "react-router-dom";
import { User, Mail, MapPin, Package, Heart, Shield, Plus, Trash2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { user, addAddress, removeAddress, isAdmin } = useAuth();

  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    fullName: user?.name || "",
    phone: "",
    street: "",
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "",
    isDefault: false
  });
  const [addrLoading, setAddrLoading] = useState(false);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddr.fullName || !newAddr.phone || !newAddr.street || !newAddr.postalCode) {
      alert("Please complete all address fields.");
      return;
    }
    setAddrLoading(true);
    try {
      await addAddress(newAddr);
      setIsAddingAddress(false);
      setNewAddr({
        fullName: user?.name || "",
        phone: "",
        street: "",
        city: "Bengaluru",
        state: "Karnataka",
        postalCode: "",
        isDefault: false
      });
    } catch (err) {
      alert("Failed to add address: " + err.message);
    } finally {
      setAddrLoading(false);
    }
  };

  const handleRemoveAddress = async (id) => {
    if (!window.confirm("Remove this address?")) return;
    try {
      await removeAddress(id);
    } catch (err) {
      alert("Failed to remove: " + err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Store
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">My Account Profile</h1>
          <p className="text-xs text-slate-400 mt-1">Manage your account information and saved delivery addresses.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Card */}
        <div className="bg-[#1a100e] border border-slate-800 rounded-3xl p-6 flex flex-col items-center text-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-slate-950 font-black text-2xl flex items-center justify-center shadow-xl shadow-amber-500/20">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">{user?.name}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
            {user?.lastLoginAt && (
              <p className="text-[10px] text-slate-500 mt-1">
                Last login: {new Date(user.lastLoginAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
              </p>
            )}
            <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/10 text-amber-300 border border-amber-400/30 uppercase">
              {user?.role === "admin" ? "Store Administrator" : "Active Member"}
            </span>
          </div>

          <div className="w-full pt-4 border-t border-slate-800 space-y-2 text-xs">
            <Link
              to="/orders"
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-400" /> My Orders
              </span>
              <span>→</span>
            </Link>

            <Link
              to="/wishlist"
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-400" /> Saved Wishlist
              </span>
              <span>→</span>
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 transition-colors border border-amber-500/30"
              >
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-400" /> Admin Dashboard
                </span>
                <span>→</span>
              </Link>
            )}
          </div>
        </div>

        {/* Saved Addresses Section */}
        <div className="md:col-span-2 bg-[#1a100e] border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">Saved Delivery Addresses</h3>
            </div>
            {!isAddingAddress && (
              <button
                onClick={() => setIsAddingAddress(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold rounded-xl border border-amber-500/30 transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Add Address
              </button>
            )}
          </div>

          {/* Add Address Form */}
          {isAddingAddress && (
            <form onSubmit={handleAddAddress} className="bg-slate-900/90 p-4 rounded-2xl border border-slate-700/80 space-y-3 text-xs">
              <h4 className="font-bold text-white text-sm">New Delivery Address</h4>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Recipient Name"
                  value={newAddr.fullName}
                  onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                  required
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  required
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <input
                type="text"
                placeholder="Street Address / House / Flat"
                value={newAddr.street}
                onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="City"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  required
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <input
                  type="text"
                  placeholder="PIN Code"
                  value={newAddr.postalCode}
                  onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
                  required
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingAddress(false)}
                  className="px-3.5 py-1.5 bg-slate-800 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addrLoading}
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold"
                >
                  {addrLoading ? "Saving..." : "Save Address"}
                </button>
              </div>
            </form>
          )}

          {/* List of existing addresses */}
          <div className="space-y-3">
            {user?.addresses && user.addresses.length > 0 ? (
              user.addresses.map((addr) => (
                <div
                  key={addr._id}
                  className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start justify-between text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{addr.fullName}</span>
                      {addr.isDefault && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-slate-300">{addr.street}</p>
                    <p className="text-slate-400">
                      {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                    <p className="text-slate-500">Phone: {addr.phone}</p>
                  </div>

                  <button
                    onClick={() => handleRemoveAddress(addr._id)}
                    className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                    title="Remove address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic">
                No delivery addresses saved yet. Add your default address for faster checkout.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
