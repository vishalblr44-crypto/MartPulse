import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem("nexus_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem("nexus_coupon");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("nexus_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem("nexus_coupon", JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem("nexus_coupon");
    }
  }, [appliedCoupon]);

  const addToCart = (product, quantity = 1) => {
    const availableStock = Number.isFinite(Number(product.stock)) ? Math.max(0, Number(product.stock)) : 99;
    if (availableStock === 0) return;

    const requestedQuantity = Math.max(1, Number(quantity) || 1);
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product === product._id || item._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product === product._id || item._id === product._id
            ? {
                ...item,
                stock: availableStock,
                quantity: Math.min(availableStock, item.quantity + requestedQuantity)
              }
            : item
        );
      }
      return [
        ...prev,
        {
          product: product._id,
          _id: product._id,
          name: product.name,
          price: product.price,
          unit: product.unit,
          image: product.image,
          category: product.category,
          stock: availableStock,
          quantity: Math.min(availableStock, requestedQuantity)
        }
      ];
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.product !== productId && item._id !== productId) return item;
        const availableStock = Number.isFinite(Number(item.stock)) ? Math.max(0, Number(item.stock)) : 99;
        if (availableStock === 0) return item;
        return { ...item, quantity: Math.min(availableStock, quantity) };
      })
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.product !== productId && item._id !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingPrice = subtotal > 500 || subtotal === 0 ? 0 : 40;
  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const totalPrice = Math.max(0, subtotal + shippingPrice - discountAmount);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const applyCouponCode = async (code) => {
    const res = await api.coupons.apply(code, subtotal);
    setAppliedCoupon({
      code: res.code,
      discount: res.discount,
      message: res.message
    });
    return res;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        itemCount,
        subtotal,
        shippingPrice,
        discountAmount,
        totalPrice,
        appliedCoupon,
        isDrawerOpen,
        setIsDrawerOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCouponCode,
        removeCoupon
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
