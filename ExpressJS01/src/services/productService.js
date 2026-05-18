const Product = require("../models/product");

const getProductsByCategory = async (category, page = 1, limit = 10) => {
  try {
    const skip = (page - 1) * limit;
    const query = category !== "Tất cả" ? { category } : {};

    const products = await Product.find(query).skip(skip).limit(limit).lean();

    const total = await Product.countDocuments(query);

    return {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

const getTopBestSellers = async (limit = 10) => {
  try {
    const products = await Product.find()
      .sort({ sold: -1 })
      .limit(limit)
      .lean();
    return products;
  } catch (error) {
    throw error;
  }
};

const getTopMostViewed = async (limit = 10) => {
  try {
    const products = await Product.find()
      .sort({ views: -1 })
      .limit(limit)
      .lean();
    return products;
  } catch (error) {
    throw error;
  }
};

const getCategories = async () => {
  try {
    const categories = await Product.distinct("category");
    return ["Tất cả", ...categories];
  } catch (error) {
    throw error;
  }
};

const incrementProductViews = async (productId) => {
  try {
    const product = await Product.findByIdAndUpdate(
      productId,
      { $inc: { views: 1 } },
      { new: true },
    );
    return product;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getProductsByCategory,
  getTopBestSellers,
  getTopMostViewed,
  getCategories,
  incrementProductViews,
};
