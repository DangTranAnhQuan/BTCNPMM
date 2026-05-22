const { Order, getStatusName } = require("../models/order");
const Cart = require("../models/cart");
const Product = require("../models/product");

class OrderService {
  static async createOrder(userId, shippingAddress, paymentMethod, notes) {
    try {
      // Get cart
      const cart = await Cart.findOne({ userId }).populate({
        path: "items.productId",
        select: "name stock images price",
      });

      if (!cart || cart.items.length === 0) {
        throw new Error("Cart is empty");
      }

      // Validate stock and prepare items
      const orderItems = [];
      for (const cartItem of cart.items) {
        const product = await Product.findById(cartItem.productId._id);
        if (!product || product.stock < cartItem.quantity) {
          throw new Error(`Product ${cartItem.productId.name} is out of stock`);
        }

        orderItems.push({
          productId: cartItem.productId._id,
          productName: cartItem.productId.name,
          quantity: cartItem.quantity,
          price: cartItem.price,
          images: cartItem.productId.images,
        });
      }

      // Create order
      const order = new Order({
        userId,
        items: orderItems,
        totalPrice: cart.totalPrice,
        status: 1,
        statusName: getStatusName(1),
        paymentMethod: paymentMethod || "COD",
        shippingAddress,
        notes,
      });

      await order.save();

      // Update product stock
      for (const orderItem of orderItems) {
        await Product.findByIdAndUpdate(orderItem.productId, {
          $inc: { stock: -orderItem.quantity, sold: orderItem.quantity },
        });
      }

      // Clear cart
      cart.items = [];
      await cart.save();

      return order;
    } catch (error) {
      throw new Error(`Create order failed: ${error.message}`);
    }
  }

  static async getUserOrders(userId, status = null) {
    try {
      let query = { userId };
      if (status) {
        query.status = parseInt(status);
      }

      const orders = await Order.find(query)
        .populate("userId", "name email")
        .sort({ createdAt: -1 });

      return orders;
    } catch (error) {
      throw new Error(`Get user orders failed: ${error.message}`);
    }
  }

  static async getOrderById(orderId, userId = null) {
    try {
      const order = await Order.findById(orderId).populate(
        "userId",
        "name email",
      );

      if (!order) {
        throw new Error("Order not found");
      }

      if (userId && order.userId._id.toString() !== userId) {
        throw new Error("Unauthorized");
      }

      return order;
    } catch (error) {
      throw new Error(`Get order failed: ${error.message}`);
    }
  }

  static async cancelOrder(orderId, userId, reason) {
    try {
      const order = await Order.findById(orderId);

      if (!order) {
        throw new Error("Order not found");
      }

      if (order.userId.toString() !== userId) {
        throw new Error("Unauthorized");
      }

      // Check if order can be cancelled
      const currentTime = new Date();
      const orderTime = new Date(order.createdAt);
      const timeDiff = (currentTime - orderTime) / (1000 * 60); // minutes

      if (order.status === 1 && timeDiff <= 30) {
        // Direct cancellation
        order.status = 6;
        order.statusName = getStatusName(6);
        order.cancelledAt = currentTime;
        order.cancellationReason = reason || "User cancelled";

        // Restore stock
        for (const item of order.items) {
          await Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: item.quantity, sold: -item.quantity },
          });
        }

        await order.save();
        return order;
      } else if (order.status === 3) {
        // Request cancellation
        order.cancellationReason = reason || "User requested cancellation";
        await order.save();
        return order;
      } else {
        throw new Error(`Cannot cancel order in status: ${order.statusName}`);
      }
    } catch (error) {
      throw new Error(`Cancel order failed: ${error.message}`);
    }
  }

  static async updateOrderStatus(orderId, newStatus) {
    try {
      const order = await Order.findById(orderId);

      if (!order) {
        throw new Error("Order not found");
      }

      if (![1, 2, 3, 4, 5, 6].includes(newStatus)) {
        throw new Error("Invalid status");
      }

      order.status = newStatus;
      order.statusName = getStatusName(newStatus);

      if (newStatus === 2) {
        order.confirmedAt = new Date();
      } else if (newStatus === 5) {
        order.deliveredAt = new Date();
      } else if (newStatus === 6) {
        order.cancelledAt = new Date();

        // Restore stock if cancelled
        for (const item of order.items) {
          await Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: item.quantity, sold: -item.quantity },
          });
        }
      }

      await order.save();
      return order;
    } catch (error) {
      throw new Error(`Update order status failed: ${error.message}`);
    }
  }

  static async getOrderHistory(
    startDate = null,
    endDate = null,
    status = null,
  ) {
    try {
      let query = {};

      if (startDate && endDate) {
        query.createdAt = {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        };
      }

      if (status) {
        query.status = parseInt(status);
      }

      const orders = await Order.find(query)
        .populate("userId", "name email")
        .sort({ createdAt: -1 });

      const totalRevenue = orders.reduce(
        (sum, order) => sum + order.totalPrice,
        0,
      );
      const totalOrders = orders.length;

      return {
        orders,
        totalOrders,
        totalRevenue,
      };
    } catch (error) {
      throw new Error(`Get order history failed: ${error.message}`);
    }
  }
}

module.exports = OrderService;
