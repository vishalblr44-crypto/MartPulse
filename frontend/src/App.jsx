import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";

import Navbar from "./components/Navbar";
import CartDrawer from "./components/CartDrawer";
import Footer from "./components/Footer";
import AstraBackground from "./components/AstraBackground";

import HomePage from "./pages/HomePage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import OrderTrackingPage from "./pages/OrderTrackingPage";
import WishlistPage from "./pages/WishlistPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProfilePage from "./pages/ProfilePage";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Admin Route Component
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated && isAdmin ? children : <Navigate to="/" replace />;
};

function AppContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isVolcanoActive, setIsVolcanoActive] = useState(
    () => localStorage.getItem("volcano_active") !== "false",
  );

  useEffect(() => {
    document.body.classList.toggle("volcano-active", isVolcanoActive);
    document.body.classList.toggle("volcano-dormant", !isVolcanoActive);
    localStorage.setItem("volcano_active", String(isVolcanoActive));
  }, [isVolcanoActive]);

  const toggleVolcano = () => setIsVolcanoActive((active) => !active);

  return (
    <div className="isolate min-h-screen flex flex-col bg-transparent text-slate-100 selection:bg-amber-500 selection:text-slate-950">
      <AstraBackground />
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isVolcanoActive={isVolcanoActive}
        onToggleVolcano={toggleVolcano}
      />
      <CartDrawer />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage searchQuery={searchQuery} setSearchQuery={setSearchQuery} />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:id/track"
            element={
              <ProtectedRoute>
                <OrderTrackingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <WishlistPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
          <Route
            path="/login"
            element={
              <LoginPage
                isVolcanoActive={isVolcanoActive}
                onToggleVolcano={toggleVolcano}
              />
            }
          />
          <Route
            path="/signup"
            element={
              <SignupPage
                isVolcanoActive={isVolcanoActive}
                onToggleVolcano={toggleVolcano}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <AppContent />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}
