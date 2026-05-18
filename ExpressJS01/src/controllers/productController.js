const {
  getProductsByCategory,
  getTopBestSellers,
  getTopMostViewed,
  getCategories,
  incrementProductViews,
} = require("../services/productService");

const getProductsCategory = async (req, res) => {
  try {
    const { category = "Tất cả", page = 1, limit = 10 } = req.query;
    const result = await getProductsByCategory(
      category,
      parseInt(page),
      parseInt(limit),
    );
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Error fetching products by category",
      error: error.message,
    });
  }
};

const getTopSellers = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const products = await getTopBestSellers(parseInt(limit));
    return res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Error fetching top sellers",
      error: error.message,
    });
  }
};

const getMostViewed = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const products = await getTopMostViewed(parseInt(limit));
    return res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Error fetching most viewed products",
      error: error.message,
    });
  }
};

const getAvailableCategories = async (req, res) => {
  try {
    const categories = await getCategories();
    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Error fetching categories",
      error: error.message,
    });
  }
};

const updateProductViews = async (req, res) => {
  try {
    const { productId } = req.params;
    const product = await incrementProductViews(productId);
    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Error updating product views",
      error: error.message,
    });
  }
};

module.exports = {
  getProductsCategory,
  getTopSellers,
  getMostViewed,
  getAvailableCategories,
  updateProductViews,
};
