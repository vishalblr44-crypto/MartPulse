import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, Eye, EyeOff, ArrowUpRight, AlertCircle, Flame, Mountain, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import VolcanoScene from "../components/VolcanoScene";

export default function SignupPage({ isVolcanoActive, onToggleVolcano }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err.message || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 bg-[#1a100e] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative">
        {/* Left Side: Brand & Interactive Volcano */}
        <div className="relative p-8 flex flex-col justify-between bg-gradient-to-b from-[#2a1711] to-[#130b08] border-b md:border-b-0 md:border-r border-slate-800 overflow-hidden">
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-2 text-base font-bold text-white">
              <img
                src="/martpulse-logo.png"
                alt=""
                aria-hidden="true"
                className="w-8 h-8 rounded-lg object-cover"
              />
              <span className="text-amber-400">MartPulse</span>
            </Link>

            <div className="mt-8 space-y-2">
              <p className="text-xs uppercase tracking-widest text-amber-400 font-bold flex items-center gap-1.5">
                <span className="w-6 h-[1px] bg-amber-400 inline-block" /> Welcome to the family
              </p>
              <h2 className="text-3xl font-extrabold text-white leading-tight">
                Fresh start. <br />
                <span className="text-amber-400">Molten energy.</span>
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                Create your account to unlock personalised mart orders, wishlists, and express 2-day deliveries.
              </p>
            </div>
          </div>

          <VolcanoScene isActive={isVolcanoActive} onToggle={onToggleVolcano} />

          <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>TAP THE CRATER TO ERUPT</span>
            <span className="text-amber-400/80">01 — SIGN UP</span>
          </div>
        </div>

        {/* Right Side: Signup Form */}
        <div className="p-8 sm:p-10 flex flex-col justify-between bg-[#160d0a]">
          <div className="flex items-center justify-between pb-3">
            <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
              JOIN MARTPULSE
            </span>
            <button
              type="button"
              onClick={onToggleVolcano}
              aria-pressed={isVolcanoActive}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs text-slate-300 hover:text-white"
            >
              {isVolcanoActive ? (
                <Flame className="w-3.5 h-3.5 text-orange-400" />
              ) : (
                <Mountain className="w-3.5 h-3.5" />
              )}
              <span>{isVolcanoActive ? "Erupting" : "Dormant"}</span>
            </button>
          </div>

          <div className="space-y-5 my-auto py-3">
            <div>
              <div className="text-xs text-amber-400 font-mono font-bold">01 / NEW ACCOUNT</div>
              <h3 className="text-2xl font-bold text-white mt-1">
                Sign <span className="text-amber-400">up.</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Get started in less than 30 seconds.</p>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 flex items-center gap-2 text-rose-400 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Vishal Gowda"
                    required
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Email address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    required
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-10 pr-10 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    required
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 text-xs shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all"
              >
                <span>{loading ? "Creating your account..." : "Sign up for MartPulse"}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </form>

            <p className="text-xs text-center text-slate-400">
              Already have an account?{" "}
              <Link to="/login" className="text-amber-400 hover:underline font-semibold">
                Log in →
              </Link>
            </p>
          </div>

          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Instant access to 60+ farm-fresh products and coupons</span>
          </div>
        </div>
      </div>
    </div>
  );
}
