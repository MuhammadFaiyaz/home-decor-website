import mongoose from "mongoose";
import { DISTRICTS } from "../config/shipping.js";

const wholeNumber = {
  validator: Number.isInteger,
  message: "{PATH} must be a whole number",
};

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

// A snapshot of the product at order time: later price changes never touch old orders
const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String, default: null },
    price: { type: Number, required: true, min: 0, validate: wholeNumber }, // paisa
    qty: { type: Number, required: true, min: 1, validate: wholeNumber },
  },
  { _id: false },
);

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, default: Date.now },
    note: { type: String, trim: true, maxlength: 300 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },

    // null for guest orders. customer + shippingAddress are always stored,
    // so guest and logged-in orders look the same to admin and the courier.
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    customer: {
      name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 60,
      },
      phone: { type: String, required: true, trim: true }, // normalized: 01XXXXXXXXX
      email: { type: String, trim: true, lowercase: true },
    },
    shippingAddress: {
      district: { type: String, required: true, enum: DISTRICTS },
      area: { type: String, required: true, trim: true, maxlength: 80 },
      address: { type: String, required: true, trim: true, maxlength: 300 },
      note: { type: String, trim: true, maxlength: 300 },
    },
    items: {
      type: [orderItemSchema],
      validate: [(v) => v.length > 0, "Order must have at least one item"],
    },

    // All money is integer paisa
    subtotal: { type: Number, required: true, min: 0, validate: wholeNumber },
    courierFee: { type: Number, required: true, min: 0, validate: wholeNumber },
    // Cash on Delivery: this is the amount the courier collects at the door
    total: { type: Number, required: true, min: 0, validate: wholeNumber },
    paymentMethod: { type: String, enum: ["cod"], default: "cod" },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },

    status: { type: String, enum: ORDER_STATUSES, default: "pending" },
    statusHistory: { type: [historySchema], default: [] },
    // Filled later by the admin module
    courier: {
      name: String,
      trackingId: String,
    },

    /* Sent by the browser once per checkout, so a double click or retry
   can never create the same order twice */
    idempotencyKey: { type: String, required: true, unique: true },
  },
  { timestamps: true },
);

orderSchema.index({ user: 1, createdAt: -1 }); // "My orders"
orderSchema.index({ "customer.phone": 1, createdAt: -1 }); // guest tracking
orderSchema.index({ status: 1, createdAt: -1 }); // admin list

orderSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const orderModel = mongoose.model("Order", orderSchema);
export default orderModel;
