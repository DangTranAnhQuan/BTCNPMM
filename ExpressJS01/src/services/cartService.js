const Cart = require("../models/cart");
const Product = require("../models/product");

class CartService {
  static async getOrCreateCart(userId) {
    try {
      let cart = await Cart.findOne({ userId }).populate({
        path: "items.productId",
        select: "name images price stock",
      });

      if (!cart) {
        cart = await Cart.create({ userId, items: [] });
      }

      return cart;
    } catch (error) {
      throw new Error(`Get or create cart failed: ${error.message}`);
    }
  }

  static async addItemToCart(userId, productId, quantity) {
    try {
      // Validate product
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error("Product not found");
      }

      if (product.stock < quantity) {
        throw new Error(`Only ${product.stock} items available`);
      }

      // Get or create cart
      let cart = await this.getOrCreateCart(userId);

      // Check if item already exists
      const existingItem = cart.items.find(
        (item) => item.productId.toString() === productId,
      );

      if (existingItem) {
        if (existingItem.quantity + quantity > product.stock) {
          throw new Error(`Only ${product.stock} items available`);
        }
        existingItem.quantity += quantity;
      } else {
        cart.items.push({
          productId,
          quantity,
          price: product.price,
        });
      }

      await cart.save();
      return cart.populate({
        path: "items.productId",
        select: "name images price stock",
      });
    } catch (error) {
      throw new Error(`Add to cart failed: ${error.message}`);
    }
  }

  static async updateCartItem(userId, productId, quantity) {
    try {
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error("Product not found");
      }

      if (quantity > product.stock) {
        throw new Error(`Only ${product.stock} items available`);
      }

      const cart = await Cart.findOne({ userId });
      if (!cart) {
        throw new Error("Cart not found");
      }

      const item = cart.items.find((i) => i.productId.toString() === productId);
      if (!item) {
        throw new Error("Item not found in cart");
      }

      item.quantity = quantity;
      await cart.save();

      return cart.populate({
        path: "items.productId",
        select: "name images price stock",
      });
    } catch (error) {
      throw new Error(`Update cart item failed: ${error.message}`);
    }
  }

  static async removeItemFromCart(userId, productId) {
    try {
      const cart = await Cart.findOne({ userId });
      if (!cart) {
        throw new Error("Cart not found");
      }

      const itemIndex = cart.items.findIndex(
        (i) => i.productId.toString() === productId,
      );

      if (itemIndex === -1) {
        throw new Error("Item not found in cart");
      }

      cart.items.splice(itemIndex, 1);
      await cart.save();

      return cart.populate({
        path: "items.productId",
        select: "name images price stock",
      });
    } catch (error) {
      throw new Error(`Remove item from cart failed: ${error.message}`);
    }
  }

  static async clearCart(userId) {
    try {
      const cart = await Cart.findOne({ userId });
      if (!cart) {
        throw new Error("Cart not found");
      }

      cart.items = [];
      await cart.save();

      return cart;
    } catch (error) {
      throw new Error(`Clear cart failed: ${error.message}`);
    }
  }

  static async getCartTotal(userId) {
    try {
      const cart = await Cart.findOne({ userId });
      if (!cart) {
        throw new Error("Cart not found");
      }

      return {
        itemCount: cart.items.length,
        totalPrice: cart.totalPrice,
      };
    } catch (error) {
      throw new Error(`Get cart total failed: ${error.message}`);
    }
  }
}

module.exports = CartService;
