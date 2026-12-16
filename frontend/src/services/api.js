const API_BASE = import.meta.env.VITE_API_URL || "/api";

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const responseBody = await response.text();
  let data;
  try {
    data = responseBody ? JSON.parse(responseBody) : null;
  } catch {
    throw new Error(`The server returned an invalid response (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(data?.message || `The request failed (HTTP ${response.status}).`);
  }
  if (data === null) {
    throw new Error("The server returned an empty response.");
  }
  return data;
};

export const api = {
  auth: {
    login: (credentials) => request("/auth/login", { method: "POST", body: JSON.stringify(credentials) }),
    register: (details) => request("/auth/register", { method: "POST", body: JSON.stringify(details) }),
    getMe: () => request("/auth/me"),
    updateProfile: (data) => request("/auth/profile", { method: "PUT", body: JSON.stringify(data) }),
    addAddress: (addr) => request("/auth/address", { method: "POST", body: JSON.stringify(addr) }),
    removeAddress: (id) => request(`/auth/address/${id}`, { method: "DELETE" }),
    getWishlist: () => request("/auth/wishlist"),
    toggleWishlist: (productId) => request(`/auth/wishlist/${productId}`, { method: "POST" })
  },
  products: {
    getAll: (params = {}) => {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          searchParams.append(key, val);
        }
      });
      const query = searchParams.toString();
      return request(`/products${query ? `?${query}` : ""}`);
    },
    getCategories: () => request("/products/categories"),
    getById: (id) => request(`/products/${id}`),
    addReview: (id, reviewData) =>
      request(`/products/${id}/reviews`, { method: "POST", body: JSON.stringify(reviewData) }),
    create: (product) => request("/products", { method: "POST", body: JSON.stringify(product) }),
    update: (id, product) => request(`/products/${id}`, { method: "PUT", body: JSON.stringify(product) }),
    delete: (id) => request(`/products/${id}`, { method: "DELETE" })
  },
  orders: {
    create: (orderData) => request("/orders", { method: "POST", body: JSON.stringify(orderData) }),
    getMyOrders: () => request("/orders/myorders"),
    getById: (id) => request(`/orders/${id}`),
    updateStatus: (id, status, note) =>
      request(`/orders/${id}/status`, { method: "PUT", body: JSON.stringify({ status, note }) })
  },
  coupons: {
    getActive: () => request("/coupons"),
    apply: (code, cartTotal) =>
      request("/coupons/apply", { method: "POST", body: JSON.stringify({ code, cartTotal }) })
  },
  admin: {
    getStats: () => request("/admin/stats"),
    getOrders: (status) => request(`/admin/orders${status ? `?status=${status}` : ""}`)
  }
};
