require("dotenv").config();
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const auth = async (req, res, next) => {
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

        const userId = decoded.id || decoded._id;
        if (!userId && decoded.email) {
          const user = await User.findOne({ email: decoded.email }).select(
            "_id email name role",
          );

          if (!user) {
            return res.status(401).json({
              message: "Không tìm thấy tài khoản",
            });
          }

          req.user = {
            id: user._id.toString(),
            _id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role,
            createdBy: "hoidanit",
          };

          return next();
        }

        req.user = {
          id: userId.toString(),
          _id: userId.toString(),
          email: decoded.email,
          name: decoded.name,
          role: decoded.role,
          createdBy: "hoidanit",
        };
        console.log(">>> check token: ", decoded);
        next();
      } catch (error) {
        return res.status(401).json({
          message: "Token bị hết hạn/hoặc không hợp lệ?",
        });
      }
    } else {
      return res.status(401).json({
        message: "Bạn chưa truy cập Access Token trong header/Hoặc token đã hết hạn",
      });
    }
  }
};

module.exports = auth;
