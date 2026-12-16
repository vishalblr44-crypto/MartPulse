import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    if (isAuthenticated) {
      api.auth
        .getWishlist()
        .then((items) => setWishlist(items || []))
        .catch((err) => console.error("Wishlist load error:", err));
    } else {
      setWishlist([]);
    }
  }, [isAuthenticated]);

  const toggleWishlist = async (product) => {
    if (!isAuthenticated) {
      alert("Please log in to save items to your wishlist.");
      return;
    }
    try {
      const updated = await api.auth.toggleWishlist(product._id);
      setWishlist(updated);
    } catch (err) {
      console.error("Failed to toggle wishlist:", err);
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => (item._id || item) === productId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        isInWishlist,
        wishlistCount: wishlist.length
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
