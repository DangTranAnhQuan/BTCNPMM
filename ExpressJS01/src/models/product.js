const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    collection: String,
    price: {
      type: Number,
      required: true,
    },
    compareAtPrice: Number,
    rating: {
      type: Number,
      default: 0,
    },
    sold: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
    stock: {
      type: Number,
      required: true,
    },
    warranty: String,
    brand: String,
    badge: String,
    shortDescription: String,
    description: String,
    images: [String],
    tags: [String],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

const Product = mongoose.model("product", productSchema);

module.exports = Product;
