const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "product",
    required: true,
  },
  productName: String,
  quantity: {
    type: Number,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  images: [String],
});

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    items: [orderItemSchema],
    totalPrice: {
      type: Number,
      required: true,
    },
    status: {
      type: Number,
      default: 1,
      enum: [1, 2, 3, 4, 5, 6],
      // 1: New order
      // 2: Order confirmed (manual or auto after 30 mins)
      // 3: Shop preparing goods
      // 4: In delivery
      // 5: Successfully delivered
      // 6: Cancelled
    },
    statusName: {
      type: String,
      default: "Đơn hàng mới",
    },
    paymentMethod: {
      type: String,
      default: "COD",
      enum: ["COD", "WALLET"],
    },
    shippingAddress: {
      fullName: String,
      phone: String,
      address: String,
      city: String,
      district: String,
      ward: String,
    },
    notes: String,
    cancellationReason: String,
    confirmedAt: Date,
    cancelledAt: Date,
    deliveredAt: Date,
  },
  { timestamps: true },
);

// Helper function to get status name
const getStatusName = (status) => {
  const statusMap = {
    1: "Đơn hàng mới",
    2: "Đã xác nhận",
    3: "Chuẩn bị hàng",
    4: "Đang giao hàng",
    5: "Đã giao thành công",
    6: "Đã hủy",
  };
  return statusMap[status] || "Không xác định";
};

// Auto-confirm order after 30 minutes if still status 1
orderSchema.statics.autoConfirmOrders = async function () {
  const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
  await this.updateMany(
    {
      status: 1,
      createdAt: { $lte: thirtyMinutesAgo },
    },
    {
      $set: {
        status: 2,
        statusName: getStatusName(2),
        confirmedAt: new Date(),
      },
    },
  );
};

const Order = mongoose.model("order", orderSchema);

module.exports = { Order, getStatusName };
