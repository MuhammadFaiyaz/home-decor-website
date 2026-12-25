import productModel from "../models/product.model.js";
import stockMovementModel from "../models/stockMovement.model.js";

// Take stock. The filter `stock >= qty` makes it atomic: two shoppers can
// never buy the last unit together. Returns the product, or null if not enough.
export const takeStock = (productId, qty, { activeOnly = false } = {}) =>
  productModel
    .findOneAndUpdate(
      {
        _id: productId,
        stock: { $gte: qty },
        ...(activeOnly && { isActive: true }),
      },
      { $inc: { stock: -qty } },
      { new: true },
    )
    .select("stock");

// Give stock back (or add new stock). Returns the product, or null if it is gone.
export const giveStock = (productId, qty) =>
  productModel
    .findOneAndUpdate(
      { _id: productId },
      { $inc: { stock: qty } },
      { new: true },
    )
    .select("stock");

// Adds the product name to entries that have none, with one query
const withNames = async (entries) => {
  const ids = [
    ...new Set(entries.filter((e) => !e.productName).map((e) => String(e.product))),
  ];
  if (!ids.length) return entries;

  const products = await productModel
    .find({ _id: { $in: ids } })
    .select("name")
    .lean();
  const names = new Map(products.map((p) => [String(p._id), p.name]));

  return entries.map((e) =>
    e.productName ? e : { ...e, productName: names.get(String(e.product)) },
  );
};

// History must never block a sale or a cancel: if writing it fails,
// the stock and the order stay correct and the error goes to the log.
export const logMovements = async (entries) => {
  if (!entries.length) return;
  try {
    await stockMovementModel.insertMany(await withNames(entries));
  } catch (err) {
    console.error("Stock history was not saved:", err);
  }
};

/** Manual change by an admin (restock, damaged, returned, correction).
 * change: +5 adds, -2 removes.
 * Returns the product,
 * or null if it would go below 0. */
export const adjustStock = async (productId, change, { reason, by, note }) => {
  const product =
    change < 0
      ? await takeStock(productId, -change)
      : await giveStock(productId, change);
  if (!product) return null;

  await logMovements([
    {
      product: productId,
      change,
      before: product.stock - change,
      after: product.stock,
      reason,
      by,
      note,
    },
  ]);

  return product
};

export const restoreOrderStock = async (order, { reason, by = null }) => {
  const entries = [];
  for (const item of order.items) {
    const product = await giveStock(item.product, item.qty);
    if (!product) continue; // the product no longer exists
    entries.push({
      product: item.product,
      change: item.qty,
      before: product.stock - item.qty,
      after: product.stock,
      reason,
      order: order._id,
      orderNumber: order.orderNumber,
      by,
    });
  }
  await logMovements(entries);
};
