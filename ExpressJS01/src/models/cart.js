const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "product",
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  price: {
    type: Number,
    required: true,
  },
});

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    items: [cartItemSchema],
    totalPrice: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// Auto-calculate total price
cartSchema.pre("save", function () {
  this.totalPrice = this.items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);
});

const Cart = mongoose.model("cart", cartSchema);

module.exports = Cart;
