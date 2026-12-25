import mongoose from "mongoose";

export const STOCK_REASONS = [
  "initial", // first stock when the product was created
  "order_placed",
  "order_cancelled",
  "order_removed",
  "restock", // new goods arrived
  "damaged",
  "returned",
  "correction", // a counting mistake fixed
];
// One row per stock change. Rows are never edited or deleted:
// a mistake is fixed with a new "correction" row.
const stockMovementSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: { type: String, trim: true },
    change: {
      type: Number,
      required: true,
      validate: {
        validator: (v) => Number.isInteger(v) && v !== 0,
        message: "change must be a non-zero whole number",
      },
    },
    before: { type: Number, required: true, min: 0 },
    after: { type: Number, required: true, min: 0 },
    reason: { type: String, enum: STOCK_REASONS, required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    orderNumber: String, // kept as text, so it still reads well if the order is removed
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, // null: system or guest
    note: { type: String, trim: true, maxlength: 200 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const blockChanges = function () {
  throw new Error("Stock history cannot be changed or deleted");
};

stockMovementSchema.pre(
  [
    "updateOne",
    "updateMany",
    "findOneAndUpdate",
    "replaceOne",
    "findOneAndReplace",
    "deleteOne",
    "deleteMany",
    "findOneAndDelete",
  ],
  blockChanges,
);

stockMovementSchema.index({ product: 1, createdAt: -1 }); // history of one product
stockMovementSchema.index({ createdAt: -1 }); // latest changes overall

const stockMovementModel = mongoose.model("StockMovement", stockMovementSchema);
export default stockMovementModel;
