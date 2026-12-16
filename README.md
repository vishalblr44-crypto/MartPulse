# MartPulse — Advanced Full-Stack MERN Platform

An advanced, modern **MERN Stack (MongoDB, Express, React, Node.js)** e-commerce platform upgraded from the original Lamp Login V3 project.

---

## 🌟 What's New & Advanced in 2.0

### 1. Modern React 18 + Vite Frontend
- **Interactive Lamp Login V3**: Preserves the signature dark-room ambient lamp, golden light cone, and interactive pull switch cord (toggles warm illumination), alongside quick 1-click test credential fill buttons.
- **Dynamic Catalog & Filtering**:
  - Category selector tabs with icons
  - Instant live search
  - Max price range slider filter
  - Multiple sorting modes: *Newest Arrivals*, *Price: Low to High*, *Price: High to Low*, *Customer Rating*
- **Slide-over Shopping Cart Drawer**:
  - Live item counter badge
  - Real-time quantity increment/decrement controls
  - Free delivery threshold tracker (*"Add ₹X more for FREE Delivery!"*)
  - Interactive coupon code system
- **Multi-Step Checkout**:
  - Shipping address form with saved address auto-fill
  - Multi-method payment simulation (*Instant UPI, Credit/Debit Card, Cash on Delivery*)
  - Instant order creation with receipt breakdown
- **Live 4-Stage Order Tracking**:
  - Visual timeline stepper: **Placed → Packed & Ready → Out for Delivery → Delivered**
  - Real-time status update logs with timestamps
  - Full item preview & destination address display
- **Wishlist & Customer Reviews**:
  - Wishlist toggle on all product cards with 1-click "Move to Cart"
  - Customer product reviews with interactive 5-star rating submission
- **Admin Control Center (`/admin`)**:
  - Revenue, order counts, product inventory, and customer metrics
  - Live Order Status updater (switch between Placed, Processing, Shipped, Delivered)
  - Full Catalogue CRUD (Add new products with photo URLs, edit price/stock, delete items)

---

## 🔑 Demo Accounts (Pre-Seeded)

| Role | Email | Password | Access |
|---|---|---|---|
| **Shopper (Customer)** | `demo@nexusmart.com` | `Demo@123` | Browsing, cart, checkout, saved address, order tracking, wishlist, reviews |
| **Administrator** | `admin@nexusmart.com` | `Admin@123` | Full access + Admin Dashboard (`/admin`), revenue stats, order status controls, product CRUD |

---

## 🏷️ Active Promotional Coupons

| Coupon Code | Discount | Minimum Order |
|---|---|---|
| `WELCOME20` | 20% off (up to ₹200) | ₹250 |
| `FRESH50` | Flat ₹50 off | ₹300 |
| `SAVENEXUS` | 15% off (up to ₹250) | ₹400 |

---

## 🌐 Public Online Web Access

Anyone with internet access on any device (phone, laptop, tablet) can visit the live website via the secure Cloudflare tunnel:
👉 **Live URL:** `https://hint-sold-maiden-myspace.trycloudflare.com`

To re-open the public online tunnel at any time:
```powershell
npm run online
```
*(Runs the production unified server and instantly creates a public HTTPS Cloudflare tunnel link)*

---

## 🚀 Running the Project Locally

### Single Command (Concurrent Run):
From the project root:
```powershell
npm run dev
```
This automatically starts:
- **Frontend (React + Vite)**: `http://localhost:5173`
- **Backend (Express REST API)**: `http://localhost:5000`

### Individual Commands:
- **Re-seed database**: `npm run seed`
- **Backend only**: `npm run backend`
- **Frontend only**: `npm run frontend`
- **Build production frontend**: `npm run build`

---

## 📁 Project Architecture

```
simplesync-nexus-mart/
├── backend/
│   ├── models/           # User, Product, Order, Review, Coupon Mongoose models
│   ├── routes/           # authRoutes, productRoutes, orderRoutes, couponRoutes, adminRoutes
│   ├── middleware/       # JWT auth & admin protection middleware
│   ├── seed.js           # 60 products + demo orders + coupons database seeder
│   ├── server.js         # Express REST API server
│   └── .env              # Backend environment configuration
├── frontend/
│   ├── src/
│   │   ├── components/   # Navbar, ProductCard, CartDrawer, LampToggle, Footer
│   │   ├── context/      # AuthContext, CartContext, WishlistContext
│   │   ├── pages/        # HomePage, ProductDetailPage, CheckoutPage, OrdersPage,
│   │   │                 # OrderTrackingPage, WishlistPage, AdminDashboardPage,
│   │   │                 # LoginPage, SignupPage, ProfilePage
│   │   ├── services/     # api.js API client
│   │   └── index.css     # Tailwind v4 + Lamp illumination animation styles
└── package.json          # Unified scripts (concurrent dev, seed, build)
```
