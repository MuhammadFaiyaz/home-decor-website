import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percentage", "fixed"], required: true },
    // percentage: 1-100 (percent). fixed: paisa (5000 = ৳50)
    value: { type: Number, required: true, min: 1 },
    minOrderAmount: { type: Number, default: 0, min: 0 }, // paisa
    maxDiscount: { type: Number, default: null, min: 0 }, // paisa
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null },
    expiresAt: { type: Date, default: null },
    usageLimit: { type: Number, default: null, min: 1 },
    usedCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
const couponModel = mongoose.model("Coupon", couponSchema);

export default couponModel