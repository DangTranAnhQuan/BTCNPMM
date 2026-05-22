const { Order } = require("../models/order");
const PaymentService = require("../services/paymentService");

// Get available payment methods
const getPaymentMethods = async (req, res) => {
  try {
    const methods = PaymentService.getAvailablePaymentMethods();

    return res.status(200).json({
      errorCode: 0,
      data: methods,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Get payment methods failed",
      error: error.message,
    });
  }
};

// Process payment for order
const processPayment = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { orderId, paymentMethod } = req.body;

    // Verify order exists and belongs to user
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

    let paymentResult;

    if (paymentMethod === "COD") {
      paymentResult = await PaymentService.processCODPayment(orderId, order);
    } else if (paymentMethod === "WALLET") {
      // TODO: Get user wallet balance from user service
      const walletBalance = 0; // Placeholder
      paymentResult = await PaymentService.processWalletPayment(
        orderId,
        userId,
        walletBalance,
      );
    } else {
      return res.status(400).json({
        errorCode: 1,
        message: "Invalid payment method",
      });
    }

    return res.status(200).json({
      errorCode: 0,
      message: "Payment processed successfully",
      data: paymentResult,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Payment processing failed",
      error: error.message,
    });
  }
};

// Verify payment status
const verifyPayment = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user.id || req.user._id;

    // Verify order exists and belongs to user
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

    const paymentStatus = await PaymentService.verifyPaymentStatus(orderId);

    return res.status(200).json({
      errorCode: 0,
      data: paymentStatus,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      errorCode: -1,
      message: "Verify payment failed",
      error: error.message,
    });
  }
};

module.exports = {
  getPaymentMethods,
  processPayment,
  verifyPayment,
};
