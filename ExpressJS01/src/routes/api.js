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
const auth = require("../middleware/auth");
const delay = require("../middleware/delay");

const routerAPI = express.Router();

// Public routes - Product endpoints (no auth required)
routerAPI.get("/products", getProductsCategory);
routerAPI.get("/products/top-sellers", getTopSellers);
routerAPI.get("/products/most-viewed", getMostViewed);
routerAPI.get("/categories", getAvailableCategories);
routerAPI.put("/products/:productId/views", updateProductViews);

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

module.exports = routerAPI;
