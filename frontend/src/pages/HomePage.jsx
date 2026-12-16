import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Sparkles, SlidersHorizontal, ArrowUpDown, Tag, RotateCcw, Loader2 } from "lucide-react";
import { api } from "../services/api";
import ProductCard from "../components/ProductCard";

export default function HomePage({ searchQuery, setSearchQuery }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["All Products"]);
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category") || "All Products");
  const [sortBy, setSortBy] = useState("newest");
  const [maxPrice, setMaxPrice] = useState(1000);
  const [loading, setLoading] = useState(true);
  const [activeCoupons, setActiveCoupons] = useState([]);

  // Sync category from URL params
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setActiveCategory(cat);
  }, [searchParams]);

  // Load categories and coupons once
  useEffect(() => {
    api.products
      .getCategories()
      .then((cats) => setCategories(cats))
      .catch((e) => console.error(e));

    api.coupons
      .getActive()
      .then((coups) => setActiveCoupons(coups))
      .catch((e) => console.error(e));
  }, []);

  // Fetch products whenever filters change
  useEffect(() => {
    setLoading(true);
    const params = {
      category: activeCategory,
      search: searchQuery || searchParams.get("search") || "",
      sort: sortBy,
      maxPrice: maxPrice < 1000 ? maxPrice : undefined
    };

    api.products
      .getAll(params)
      .then((data) => setProducts(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [activeCategory, searchQuery, searchParams, sortBy, maxPrice]);

  const handleCategorySelect = (cat) => {
    setActiveCategory(cat);
    if (cat === "All Products") {
      searchParams.delete("category");
    } else {
      searchParams.set("category", cat);
    }
    setSearchParams(searchParams);
  };

  const handleResetFilters = () => {
    setActiveCategory("All Products");
    setSortBy("newest");
    setMaxPrice(1000);
    setSearchQuery("");
    setSearchParams({});
  };

  const categoryIcons = {
    "All Products": "✨",
    Vegetables: "🥦",
    Groceries: "🛒",
    "Daily Essentials": "🧼",
    Clothing: "👕",
    Toys: "🧸",
    Dairy: "🥛",
    Beverages: "🧋",
    Snacks: "🍿",
    Bakery: "🥐",
    "Frozen Foods": "🧊",
    "Pet Supplies": "🐾",
    Stationery: "✏️"
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Banner with Volcanic Glow Accent */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-[#141822] to-amber-950/30 border border-slate-800 p-8 sm:p-12 shadow-2xl">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5" /> Your Smart Neighbourhood Mart
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Everything you need. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500">
              Fresh, fast, and light.
            </span>
          </h1>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            From farm-fresh vegetables and pantry staples to bakery treats, frozen favourites, pet supplies, and more,
            explore 90+ products across 12 categories.
          </p>

          {/* Active Promo Badges */}
          {activeCoupons.length > 0 && (
            <div className="pt-2 flex flex-wrap gap-2">
              {activeCoupons.slice(0, 3).map((c) => (
                <div
                  key={c.code}
                  className="flex items-center gap-1.5 bg-slate-900/90 border border-amber-500/40 px-3 py-1 rounded-full text-xs text-amber-300"
                >
                  <Tag className="w-3 h-3 text-amber-400" />
                  <span className="font-mono font-bold text-white">{c.code}</span>: {c.description}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Categories Horizontal Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategorySelect(cat)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              activeCategory === cat
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 scale-105"
                : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white"
            }`}
          >
            <span>{categoryIcons[cat] || "🛍️"}</span>
            <span>{cat}</span>
          </button>
        ))}
      </div>

      {/* Filter and Sorting Controls */}
      <div className="bg-[#1a100e] border border-slate-800/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        {/* Left: Active state info */}
        <div className="flex items-center gap-2 text-slate-300">
          <SlidersHorizontal className="w-4 h-4 text-amber-400" />
          <span className="font-bold text-white">{products.length} Products</span>
          <span>in {activeCategory}</span>
          {(searchQuery || activeCategory !== "All Products" || maxPrice < 1000) && (
            <button
              onClick={handleResetFilters}
              className="ml-2 flex items-center gap-1 text-amber-400 hover:text-amber-300 underline font-medium"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          )}
        </div>

        {/* Right: Price Slider & Sort Dropdown */}
        <div className="flex flex-wrap items-center gap-4">
          {/* Max Price Slider */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Max Price:</span>
            <input
              type="range"
              min="20"
              max="1000"
              step="20"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="accent-amber-500 cursor-pointer w-24 sm:w-32"
            />
            <span className="font-bold text-white min-w-[45px]">₹{maxPrice}</span>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700/80 rounded-xl px-2.5 py-1.5 text-slate-200">
            <ArrowUpDown className="w-3.5 h-3.5 text-amber-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-slate-100 focus:outline-none cursor-pointer"
            >
              <option value="newest" className="bg-slate-900">
                Newest Arrivals
              </option>
              <option value="price-asc" className="bg-slate-900">
                Price: Low to High
              </option>
              <option value="price-desc" className="bg-slate-900">
                Price: High to Low
              </option>
              <option value="rating" className="bg-slate-900">
                Customer Rating
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Grid or Loading / Empty state */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center text-slate-400 space-y-3">
          <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
          <p className="text-sm">Fetching fresh products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="py-20 text-center bg-[#1a100e] border border-slate-800 rounded-3xl p-8 space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-800/80 text-3xl mx-auto flex items-center justify-center">
            🔎
          </div>
          <h3 className="text-lg font-bold text-white">No products found</h3>
          <p className="text-slate-400 text-xs max-w-sm mx-auto">
            We couldn't find items matching your search or filters. Try adjusting your query or price range.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md shadow-amber-500/20"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
