import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Star, ShoppingBag, Plus, Check } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [justAdded, setJustAdded] = useState(false);

  const isFavorited = isInWishlist(product._id);
  const stock = Number.isFinite(Number(product.stock)) ? Math.max(0, Number(product.stock)) : 0;
  const isOutOfStock = stock === 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  return (
    <article className="group relative bg-[#1c1210] border border-slate-800/90 hover:border-amber-500/40 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-[0_10px_25px_-5px_rgba(0,0,0,0.5),0_0_15px_rgba(245,158,11,0.1)] hover:-translate-y-1">
      {/* Product Image Container */}
      <Link to={`/product/${product._id}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-900">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80";
          }}
        />

        {/* Tag Badge */}
        {isOutOfStock ? (
          <span className="absolute top-2.5 left-2.5 bg-rose-950/90 text-rose-300 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-rose-500/40">
            Out of Stock
          </span>
        ) : product.tag ? (
          <span className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-md text-amber-400 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-amber-500/30">
            {product.tag}
          </span>
        ) : null}

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistClick}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-all ${
            isFavorited
              ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30"
              : "bg-slate-950/70 text-slate-300 hover:text-white hover:bg-slate-900"
          }`}
          title={isFavorited ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`w-4 h-4 ${isFavorited ? "fill-current" : ""}`} />
        </button>

        {/* Discount Badge */}
        {discountPercent && (
          <span className="absolute bottom-2.5 left-2.5 bg-emerald-500/90 text-slate-950 font-extrabold text-[10px] px-2 py-0.5 rounded-md">
            {discountPercent}% OFF
          </span>
        )}
      </Link>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="flex items-center gap-1 font-medium">
              <span>{product.emoji}</span>
              <span>{product.category}</span>
            </span>
            <div className="flex items-center gap-1 text-amber-400 font-semibold">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{product.rating || 4.5}</span>
              <span className="text-slate-500 text-[10px]">({product.numReviews || 0})</span>
            </div>
          </div>

          <Link
            to={`/product/${product._id}`}
            className="font-semibold text-slate-100 hover:text-amber-400 transition-colors line-clamp-1 text-base"
          >
            {product.name}
          </Link>
          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{product.description}</p>
        </div>

        {/* Pricing & Add to Cart */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-white">₹{product.price}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-slate-500 line-through">₹{product.originalPrice}</span>
              )}
            </div>
            <span className="text-[11px] text-slate-400 block -mt-0.5">/ {product.unit}</span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`p-2.5 rounded-xl font-semibold flex items-center gap-1.5 text-xs transition-all ${
              isOutOfStock
                ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                : justAdded
                ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20"
                : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20 active:scale-95"
            }`}
            title={isOutOfStock ? "This product is out of stock" : "Add item to cart"}
          >
            {isOutOfStock ? (
              <span>Out of Stock</span>
            ) : justAdded ? (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                <span className="hidden sm:inline">Added</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span className="hidden sm:inline">Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
