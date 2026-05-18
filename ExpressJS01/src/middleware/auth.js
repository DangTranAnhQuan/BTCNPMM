require("dotenv").config();
const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  const white_lists = [
    "/",
    "/register",
    "/login",
    "/forgot-password",
    "/products",
    "/categories",
  ];

  // Check if path is product-related (for top-sellers, most-viewed, views)
  const isProductPath =
    req.originalUrl.includes("/products") ||
    req.originalUrl.includes("/categories");

  if (
    white_lists.find((item) => "/v1/api" + item === req.originalUrl) ||
    isProductPath
  ) {
    next();
  } else {
    if (req?.headers?.authorization?.split(" ")?.[1]) {
      const token = req.headers.authorization.split(" ")[1];

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {
          email: decoded.email,
          name: decoded.name,
          role: decoded.role,
          createdBy: "hoidanit",
        };
        console.log(">>> check token: ", decoded);
        next();
      } catch (error) {
        return res.status(401).json({
          message: "Token b? h?t h?n/ho?c không h?p l?",
        });
      }
    } else {
      return res.status(401).json({
        message: "B?n chua truy?n Access Token ? header/Ho?c token b? h?t h?n",
      });
    }
  }
};

module.exports = auth;
