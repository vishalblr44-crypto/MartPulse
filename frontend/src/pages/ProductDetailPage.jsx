import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Star, Heart, Plus, Minus, ShoppingBag, ArrowLeft, ShieldCheck, Truck, RefreshCw, Send, Loader2 } from "lucide-react";
import { api } from "../services/api";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, setIsDrawerOpen } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated, user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    setLoading(true);
    api.products
      .getById(id)
      .then((data) => setProduct(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
        <p className="text-sm">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center bg-[#1a100e] rounded-2xl border border-slate-800">
        <h2 className="text-xl font-bold text-white mb-2">Product Not Found</h2>
        <p className="text-sm text-slate-400 mb-6">The item you are looking for does not exist or has been removed.</p>
        <Link to="/" className="px-5 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs">
          Return to Shop
        </Link>
      </div>
    );
  }

  const stock = Number.isFinite(Number(product.stock)) ? Math.max(0, Number(product.stock)) : 0;
  const isOutOfStock = stock === 0;
  const isFavorited = isInWishlist(product._id);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    setIsDrawerOpen(true);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    navigate("/checkout");
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert("Please log in to leave a review.");
      return;
    }
    if (!commentInput.trim()) return;

    setReviewSubmitting(true);
    setReviewError("");
    try {
      const newReview = await api.products.addReview(product._id, {
        rating: ratingInput,
        comment: commentInput
      });
      setProduct((prev) => ({
        ...prev,
        reviews: [newReview, ...(prev.reviews || [])],
        numReviews: (prev.numReviews || 0) + 1
      }));
      setCommentInput("");
    } catch (err) {
      setReviewError(err.message || "Failed to submit review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Back Link */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Catalog
      </Link>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Product Image */}
        <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl aspect-square">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";
            }}
          />
          {product.tag && (
            <span className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md text-amber-400 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/30">
              {product.tag}
            </span>
          )}
          <button
            onClick={() => toggleWishlist(product)}
            className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-md transition-all ${
              isFavorited
                ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30"
                : "bg-slate-950/80 text-slate-300 hover:text-white"
            }`}
          >
            <Heart className={`w-5 h-5 ${isFavorited ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* Product Details & Actions */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold tracking-wider uppercase">
              <span>{product.emoji}</span>
              <span>{product.category}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">{product.name}</h1>

            {/* Rating Stars */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating || 5) ? "fill-current" : "text-slate-700"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-white">{product.rating}</span>
              <span className="text-xs text-slate-400">({product.numReviews || 0} customer reviews)</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex items-baseline gap-3">
            <span className="text-3xl sm:text-4xl font-black text-white">₹{product.price}</span>
            {product.originalPrice && (
              <span className="text-lg text-slate-500 line-through">₹{product.originalPrice}</span>
            )}
            <span className="text-sm text-slate-400">/ {product.unit}</span>
            <span
              className={`ml-auto text-xs px-2.5 py-1 rounded-full font-bold ${
                isOutOfStock ? "bg-rose-500/20 text-rose-400" : "bg-emerald-500/20 text-emerald-400"
              }`}
            >
              {isOutOfStock ? "Out of Stock" : `${stock} in stock`}
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-slate-300 leading-relaxed">{product.description}</p>

          {/* Quantity Selector & Action Buttons */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-slate-400">Quantity:</span>
              <div className="flex items-center border border-slate-700 rounded-xl overflow-hidden bg-slate-900">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="px-3 py-2 text-slate-300 hover:text-white hover:bg-slate-800"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-bold text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                  disabled={isOutOfStock || quantity >= stock}
                  className="px-3 py-2 text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="w-full bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30 font-bold py-3 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" /> {isOutOfStock ? "Out of Stock" : "Add to Cart"}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-3 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isOutOfStock ? "Unavailable" : "Buy Now"}
              </button>
            </div>
          </div>

          {/* Value Highlights */}
          <div className="border-t border-slate-800/80 pt-6 grid grid-cols-3 gap-4 text-center text-slate-400 text-xs">
            <div className="flex flex-col items-center gap-1.5">
              <Truck className="w-5 h-5 text-amber-400" />
              <span>Fast 2-Day Delivery</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>100% Quality Checked</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <RefreshCw className="w-5 h-5 text-sky-400" />
              <span>Easy Doorstep Return</span>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="border-t border-slate-800/80 pt-12 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Customer Ratings & Reviews</h2>
            <p className="text-xs text-slate-400 mt-1">Real feedback from verified mart shoppers</p>
          </div>
        </div>

        {/* Add Review Form */}
        <div className="bg-[#1a100e] border border-slate-800 rounded-2xl p-6">
          <h3 className="text-base font-semibold text-white mb-2">Write a Review</h3>
          {isAuthenticated ? (
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">Your Rating:</span>
                <div className="flex gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRatingInput(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= ratingInput ? "fill-current text-amber-400" : "text-slate-700"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                rows={3}
                placeholder="Share your experience with this item (e.g., taste, freshness, quality)..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                required
              />

              {reviewError && <p className="text-xs text-rose-400">{reviewError}</p>}

              <button
                type="submit"
                disabled={reviewSubmitting}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-md shadow-amber-500/20 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{reviewSubmitting ? "Posting..." : "Submit Review"}</span>
              </button>
            </form>
          ) : (
            <p className="text-xs text-slate-400">
              Please{" "}
              <Link to="/login" className="text-amber-400 underline font-semibold">
                log in
              </Link>{" "}
              to write a review for this product.
            </p>
          )}
        </div>

        {/* Existing Reviews List */}
        <div className="space-y-4">
          {product.reviews && product.reviews.length > 0 ? (
            product.reviews.map((rev) => (
              <div key={rev._id} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 font-bold text-xs flex items-center justify-center">
                      {rev.userName?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{rev.userName}</h4>
                      <span className="text-[10px] text-emerald-400 font-medium">✓ Verified Buyer</span>
                    </div>
                  </div>
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < rev.rating ? "fill-current" : "text-slate-700"}`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pt-1">{rev.comment}</p>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500 italic">No reviews yet. Be the first to review this product!</p>
          )}
        </div>
      </section>
    </div>
  );
}
