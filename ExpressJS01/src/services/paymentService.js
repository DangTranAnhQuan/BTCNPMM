const { Order } = require("../models/order");

// Payment service for handling different payment methods
class PaymentService {
  // Process COD (Cash on Delivery) payment
  static async processCODPayment(orderId, orderData) {
    try {
      const order = await Order.findById(orderId);

      if (!order) {
        throw new Error("Order not found");
      }

      // COD payment doesn't require immediate processing
      // Just confirm the payment method and order
      order.paymentMethod = "COD";
      await order.save();

      return {
        success: true,
        message: "COD payment registered successfully",
        orderId: order._id,
        paymentMethod: "COD",
        totalAmount: order.totalPrice,
        status: "pending",
        note: "Payment will be collected upon delivery",
      };
    } catch (error) {
      throw new Error(`COD Payment Processing Failed: ${error.message}`);
    }
  }

  // Process wallet payment (future implementation)
  static async processWalletPayment(orderId, userId, walletBalance) {
    try {
      const order = await Order.findById(orderId);

      if (!order) {
        throw new Error("Order not found");
      }

      if (walletBalance < order.totalPrice) {
        throw new Error("Insufficient wallet balance");
      }

      // Deduct from wallet and mark as paid
      order.paymentMethod = "WALLET";
      // In real system, would update user wallet balance here
      await order.save();

      return {
        success: true,
        message: "Wallet payment processed successfully",
        orderId: order._id,
        paymentMethod: "WALLET",
        totalAmount: order.totalPrice,
        status: "paid",
      };
    } catch (error) {
      throw new Error(`Wallet Payment Processing Failed: ${error.message}`);
    }
  }

  // Verify payment status
  static async verifyPaymentStatus(orderId) {
    try {
      const order = await Order.findById(orderId);

      if (!order) {
        throw new Error("Order not found");
      }

      return {
        orderId: order._id,
        paymentMethod: order.paymentMethod,
        totalAmount: order.totalPrice,
        status: order.paymentMethod === "COD" ? "pending" : "paid",
        orderStatus: order.status,
      };
    } catch (error) {
      throw new Error(`Payment Verification Failed: ${error.message}`);
    }
  }

  // Get available payment methods
  static getAvailablePaymentMethods() {
    return [
      {
        id: "COD",
        name: "Thanh toán khi nhận hàng (COD)",
        description: "Thanh toán bằng tiền mặt khi nhận hàng",
        icon: "dollar",
        enabled: true,
      },
      {
        id: "WALLET",
        name: "Ví điện tử",
        description: "Thanh toán bằng ví điện tử",
        icon: "wallet",
        enabled: true,
      },
    ];
  }
}

module.exports = PaymentService;
