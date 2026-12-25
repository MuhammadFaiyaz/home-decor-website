import { connectDB, disconnectDB } from "../config/db.js";
import orderModel from "../models/order.model.js";
import productModel from "../models/product.model.js";
import stockMovementModel from "../models/stockMovement.model.js";

// One-time fix for data created before the admin module existed.
// Safe to run again: every step only touches rows that still need it.

await connectDB();

// 1. deliveredAt for orders that were delivered before this field existed
const delivered = await orderModel
  .find({ status: "delivered", deliveredAt: null })
  .select("statusHistory updatedAt")
  .lean();

if (delivered.length) {
  await orderModel.bulkWrite(
    delivered.map((order) => {
      const entry = order.statusHistory?.findLast?.(
        (h) => h.status === "delivered",
      );
      return {
        updateOne: {
          filter: { _id: order._id },
          update: { $set: { deliveredAt: entry?.at ?? order.updatedAt } },
        },
      };
    }),
  );
}
console.log(`deliveredAt set on ${delivered.length} orders`);

// 2. An opening-balance row for products that have no stock history yet,
// so the history explains the stock they already have

const withHistory = await stockMovementModel.distinct("product");
const products = await productModel
  .find({ _id: { $nin: withHistory }, stock: { $gt: 0 } })
  .select("name stock")
  .lean();

  if (products.length) {
  await stockMovementModel.insertMany(
    products.map((p) => ({
      product: p._id,
      productName: p.name,
      change: p.stock,
      before: 0,
      after: p.stock,
      reason: "initial",
      note: "Opening balance",
    })),
  );
}
console.log(`Opening balance written for ${products.length} products`);

// 3. Product names on older history rows.
// The native collection is used on purpose: the model blocks edits to history,
// and this one-time fill only adds a name that is missing.
const named = await productModel.find().select("name").lean();
if (named.length) {
  const result = await stockMovementModel.collection.bulkWrite(
    named.map((p) => ({
      updateMany: {
        filter: { product: p._id, productName: { $exists: false } },
        update: { $set: { productName: p.name } },
      },
    })),
  );
  console.log(`Product names added to ${result.modifiedCount} history rows`);
}

await disconnectDB();