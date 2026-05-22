const express = require("express");
const {
  createUser,
  handleLogin,
  getUser,
  getAccount,
  handleForgotPassword,
} = require("../controllers/userController");
const {
  getProductsCategory,
  getTopSellers,
  getMostViewed,
  getAvailableCategories,
  updateProductViews,
} = require("../controllers/productController");
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/cartController");
const {
  createOrder,
  getUserOrders,
  getOrderDetail,
  cancelOrder,
  updateOrderStatus,
  getOrderHistory,
} = require("../controllers/orderController");
const {
  getPaymentMethods,
  processPayment,
  verifyPayment,
} = require("../controllers/paymentController");
const auth = require("../middleware/auth");
const delay = require("../middleware/delay");

const routerAPI = express.Router();

// Public routes - Product endpoints (no auth required)
routerAPI.get("/products", getProductsCategory);
routerAPI.get("/products/top-sellers", getTopSellers);
routerAPI.get("/products/most-viewed", getMostViewed);
routerAPI.get("/categories", getAvailableCategories);
routerAPI.put("/products/:productId/views", updateProductViews);
routerAPI.get("/payment-methods", getPaymentMethods);

// Protected routes - User endpoints (auth required)
routerAPI.use(auth);

routerAPI.get("/", (req, res) => {
  return res.status(200).json("Hello world api");
});

// User routes
routerAPI.post("/register", createUser);
routerAPI.post("/login", handleLogin);

routerAPI.get("/user", getUser);
routerAPI.get("/account", delay, getAccount);
routerAPI.post("/forgot-password", handleForgotPassword);

// Cart routes
routerAPI.get("/cart", getCart);
routerAPI.post("/cart/add", addToCart);
routerAPI.put("/cart/update", updateCartItem);
routerAPI.post("/cart/remove", removeFromCart);
routerAPI.post("/cart/clear", clearCart);

// Order routes
routerAPI.post("/orders", createOrder);
routerAPI.get("/orders", getUserOrders);
routerAPI.get("/orders/:orderId", getOrderDetail);
routerAPI.post("/orders/:orderId/cancel", cancelOrder);
routerAPI.put("/orders/:orderId/status", updateOrderStatus);
routerAPI.get("/admin/orders/history", getOrderHistory);

// Payment routes
routerAPI.post("/payments/process", processPayment);
routerAPI.get("/payments/:orderId/verify", verifyPayment);

module.exports = routerAPI;
