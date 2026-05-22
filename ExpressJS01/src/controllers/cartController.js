const Cart = require("../models/cart");
const Product = require("../models/product");

// Get user's cart
const getCart = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    let cart = await Cart.findOne({ userId }).populate({
      path: "items.productId",
      select: "name images price stock",
    });

    if (!cart) {
      cart = await Cart.create({ userId, items: [] });
    }

    return res.status(200).json({
      errorCode: 0,
      data: cart,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Get cart failed",
      error: error.message,
    });
  }
};

// Add item to cart
const addToCart = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { productId, quantity } = req.body;

    // Validate input
    if (!productId || !quantity || quantity < 1) {
      return res.status(400).json({
        errorCode: 1,
        message: "Invalid product ID or quantity",
      });
    }

    // Check product exists and has stock
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        errorCode: 1,
        message: "Product not found",
      });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        errorCode: 1,
        message: `Only ${product.stock} items available`,
      });
    }

    // Find or create cart
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = await Cart.create({ userId, items: [] });
    }

    // Check if product already in cart
    const existingItem = cart.items.find(
      (item) => item.productId.toString() === productId,
    );

    if (existingItem) {
      // Update quantity
      if (existingItem.quantity + quantity > product.stock) {
        return res.status(400).json({
          errorCode: 1,
          message: `Only ${product.stock} items available`,
        });
      }
      existingItem.quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        productId,
        quantity,
        price: product.price,
      });
    }

    await cart.save();
    await cart.populate({
      path: "items.productId",
      select: "name images price stock",
    });

    return res.status(200).json({
      errorCode: 0,
      message: "Added to cart successfully",
      data: cart,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Add to cart failed",
      error: error.message,
    });
  }
};

// Update cart item quantity
const updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { productId, quantity } = req.body;

    if (!productId || !quantity || quantity < 1) {
      return res.status(400).json({
        errorCode: 1,
        message: "Invalid product ID or quantity",
      });
    }

    // Check product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        errorCode: 1,
        message: "Product not found",
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        errorCode: 1,
        message: `Only ${product.stock} items available`,
      });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        errorCode: 1,
        message: "Cart not found",
      });
    }

    const item = cart.items.find((i) => i.productId.toString() === productId);
    if (!item) {
      return res.status(404).json({
        errorCode: 1,
        message: "Item not found in cart",
      });
    }

    item.quantity = quantity;
    await cart.save();
    await cart.populate({
      path: "items.productId",
      select: "name images price stock",
    });

    return res.status(200).json({
      errorCode: 0,
      message: "Updated cart successfully",
      data: cart,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Update cart failed",
      error: error.message,
    });
  }
};

// Remove item from cart
const removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        errorCode: 1,
        message: "Product ID is required",
      });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        errorCode: 1,
        message: "Cart not found",
      });
    }

    const itemIndex = cart.items.findIndex(
      (i) => i.productId.toString() === productId,
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        errorCode: 1,
        message: "Item not found in cart",
      });
    }

    cart.items.splice(itemIndex, 1);
    await cart.save();
    await cart.populate({
      path: "items.productId",
      select: "name images price stock",
    });

    return res.status(200).json({
      errorCode: 0,
      message: "Removed from cart successfully",
      data: cart,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Remove from cart failed",
      error: error.message,
    });
  }
};

// Clear cart
const clearCart = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        errorCode: 1,
        message: "Cart not found",
      });
    }

    cart.items = [];
    await cart.save();

    return res.status(200).json({
      errorCode: 0,
      message: "Cart cleared successfully",
      data: cart,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Clear cart failed",
      error: error.message,
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
