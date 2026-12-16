import React from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2, ArrowLeft } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

export default function WishlistPage() {
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart, setIsDrawerOpen } = useCart();

  const handleMoveToCart = (product) => {
    addToCart(product, 1);
    toggleWishlist(product);
    setIsDrawerOpen(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">My Saved Wishlist</h1>
          <p className="text-xs text-slate-400 mt-1">
            Items you loved and saved for later. Move them to your cart with a single click.
          </p>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <div className="py-20 text-center bg-[#1a100e] border border-slate-800 rounded-3xl p-8 space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-800/80 text-3xl mx-auto flex items-center justify-center">
            ❤️
          </div>
          <h3 className="text-lg font-bold text-white">Your wishlist is empty</h3>
          <p className="text-slate-400 text-xs max-w-sm mx-auto">
            Browse our fresh produce and everyday groceries and tap the heart icon on any card to save it here.
          </p>
          <Link
            to="/"
            className="inline-block px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md shadow-amber-500/20"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.map((item) => (
            <div
              key={item._id}
              className="bg-[#1a100e] border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between group hover:border-amber-500/40 transition-all shadow-lg"
            >
              <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <button
                  onClick={() => toggleWishlist(item)}
                  className="absolute top-2.5 right-2.5 p-2 rounded-full bg-slate-950/80 text-rose-400 hover:text-white hover:bg-rose-500 transition-all"
                  title="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                    {item.category}
                  </span>
                  <Link
                    to={`/product/${item._id}`}
                    className="block font-semibold text-white hover:text-amber-400 text-sm line-clamp-1 mt-0.5"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-400 mt-1">
                    <span className="text-base font-bold text-white">₹{item.price}</span> / {item.unit}
                  </p>
                </div>

                <button
                  onClick={() => handleMoveToCart(item)}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Move to Cart</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
