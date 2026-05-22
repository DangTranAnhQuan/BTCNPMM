const { Order, getStatusName } = require("../models/order");
const Cart = require("../models/cart");
const Product = require("../models/product");

// Create order from cart
const createOrder = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const {
      shippingAddress,
      paymentMethod,
      notes,
      items: providedItems,
    } = req.body;

    // Validate shipping address
    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.address
    ) {
      return res.status(400).json({
        errorCode: 1,
        message: "Invalid shipping address",
      });
    }

    let orderItems = [];
    let totalPrice = 0;

    if (Array.isArray(providedItems) && providedItems.length > 0) {
      // Create order directly from provided items (Buy Now flow)
      for (const it of providedItems) {
        const pid = it.productId;
        const qty = parseInt(it.quantity, 10) || 0;

        const product = await Product.findById(pid);
        if (!product || product.stock < qty) {
          return res.status(400).json({
            errorCode: 1,
            message: `Product ${product?.name || pid} is out of stock`,
          });
        }

        const price = it.price || product.price || 0;
        orderItems.push({
          productId: pid,
          productName: product.name,
          quantity: qty,
          price,
          images: product.images || [],
        });
        totalPrice += price * qty;
      }
    } else {
      // Fallback: create order from user's cart
      const cart = await Cart.findOne({ userId }).populate({
        path: "items.productId",
        select: "name stock images price",
      });

      if (!cart || cart.items.length === 0) {
        return res.status(400).json({
          errorCode: 1,
          message: "Cart is empty",
        });
      }

      for (const cartItem of cart.items) {
        const product = await Product.findById(cartItem.productId._id);
        if (!product || product.stock < cartItem.quantity) {
          return res.status(400).json({
            errorCode: 1,
            message: `Product ${cartItem.productId.name} is out of stock`,
          });
        }

        orderItems.push({
          productId: cartItem.productId._id,
          productName: cartItem.productId.name,
          quantity: cartItem.quantity,
          price: cartItem.price,
          images: cartItem.productId.images,
        });
      }

      totalPrice = cart.totalPrice;
    }

    // Create order
    const order = await Order.create({
      userId,
      items: orderItems,
      totalPrice,
      status: 1,
      statusName: getStatusName(1),
      paymentMethod: paymentMethod || "COD",
      shippingAddress,
      notes,
      createdAt: new Date(),
    });

    // Update product stock
    for (const orderItem of orderItems) {
      await Product.findByIdAndUpdate(orderItem.productId, {
        $inc: { stock: -orderItem.quantity, sold: orderItem.quantity },
      });
    }

    // If order was created from cart, clear cart
    if (!Array.isArray(providedItems) || providedItems.length === 0) {
      const cart = await Cart.findOne({ userId });
      if (cart) {
        cart.items = [];
        await cart.save();
      }
    }

    // Populate order for response
    await order.populate("userId", "name email");

    return res.status(201).json({
      errorCode: 0,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Create order failed",
      error: error.message,
    });
  }
};

// Get user's orders
const getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { status } = req.query;

    let query = { userId };
    if (status) {
      query.status = parseInt(status);
    }

    const orders = await Order.find(query)
      .populate("userId", "name email")
      .populate("items.productId", "name images price")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      errorCode: 0,
      data: orders,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Get orders failed",
      error: error.message,
    });
  }
};

// Get order detail
const getOrderDetail = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user.id || req.user._id;

    const order = await Order.findById(orderId)
      .populate("userId", "name email")
      .populate("items.productId", "name images price");

    if (!order) {
      return res.status(404).json({
        errorCode: 1,
        message: "Order not found",
      });
    }

    // Check if order belongs to user
    if (order.userId._id.toString() !== userId) {
      return res.status(403).json({
        errorCode: 1,
        message: "Unauthorized",
      });
    }

    return res.status(200).json({
      errorCode: 0,
      data: order,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Get order detail failed",
      error: error.message,
    });
  }
};

// Cancel order
const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;
    const userId = req.user.id || req.user._id;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        errorCode: 1,
        message: "Order not found",
      });
    }

    if (order.userId.toString() !== userId) {
      return res.status(403).json({
        errorCode: 1,
        message: "Unauthorized",
      });
    }

    // Check if order can be cancelled
    // Can only cancel within 30 minutes if status is 1
    // Or request cancellation if status is 3
    const currentTime = new Date();
    const orderTime = new Date(order.createdAt);
    const timeDiff = (currentTime - orderTime) / (1000 * 60); // minutes

    if (order.status === 1 && timeDiff <= 30) {
      // Can cancel directly
      order.status = 6;
      order.statusName = getStatusName(6);
      order.cancelledAt = currentTime;
      order.cancellationReason = reason || "User cancelled";

      // Restore product stock
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity, sold: -item.quantity },
        });
      }

      await order.save();

      return res.status(200).json({
        errorCode: 0,
        message: "Order cancelled successfully",
        data: order,
      });
    } else if (order.status === 3) {
      // Request cancellation - update status to pending cancellation
      // For now, we'll use a separate field to track cancellation request
      order.cancellationReason = reason || "User requested cancellation";
      // In a real system, this would notify the shop
      await order.save();

      return res.status(200).json({
        errorCode: 0,
        message: "Cancellation request sent to shop",
        data: order,
      });
    } else {
      return res.status(400).json({
        errorCode: 1,
        message: `Cannot cancel order in status: ${order.statusName}`,
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Cancel order failed",
      error: error.message,
    });
  }
};

// Update order status (admin only - for shop management)
const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!status || ![1, 2, 3, 4, 5, 6].includes(status)) {
      return res.status(400).json({
        errorCode: 1,
        message: "Invalid status",
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        errorCode: 1,
        message: "Order not found",
      });
    }

    order.status = status;
    order.statusName = getStatusName(status);

    if (status === 2) {
      order.confirmedAt = new Date();
    } else if (status === 5) {
      order.deliveredAt = new Date();
    } else if (status === 6) {
      order.cancelledAt = new Date();
      // Restore stock if cancelled after order creation
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity, sold: -item.quantity },
        });
      }
    }

    await order.save();

    return res.status(200).json({
      errorCode: 0,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Update order status failed",
      error: error.message,
    });
  }
};

// Get order history (sales report - admin)
const getOrderHistory = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;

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

    return res.status(200).json({
      errorCode: 0,
      data: {
        orders,
        totalOrders,
        totalRevenue,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Get order history failed",
      error: error.message,
    });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderDetail,
  cancelOrder,
  updateOrderStatus,
  getOrderHistory,
};
