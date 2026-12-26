import { LOW_STOCK_AT, MAX_STOCK } from "../config/inventory.js";
import productModel from "../models/product.model.js";
import stockMovementModel from "../models/stockMovement.model.js";
import AppError from "../utils/AppError.js";
import catchAsync from "../utils/catchAsync.js";
import { adjustStock } from "../utils/stock.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Inactive products are left out: they are not for sale, and Products manages them.

// GET /inventory/summary  (admin)
export const inventorySummaryController = catchAsync(async (req, res) => {
  const [out, low, active] = await Promise.all([
    productModel.countDocuments({ isActive: true, stock: 0 }),
    productModel.countDocuments({
      isActive: true,
      stock: { $gt: 0, $lte: LOW_STOCK_AT },
    }),
    productModel.countDocuments({ isActive: true }),
  ]);

  res.json({
    success: true,
    data: { lowStockAt: LOW_STOCK_AT, out, low, active },
  });
});

// GET /inventory/products  (admin) lowest stock first
export const listInventoryController = catchAsync(async (req, res) => {
  const { page, limit, filter, q } = req.validated.query;
  const where = { isActive: filter !== "inactive"  };

  if (filter === "out") where.stock = 0;
  if (filter === "attention") where.stock = { $lte: LOW_STOCK_AT };

  if (q) {
    const term = escapeRegex(q);
    where.$or = [
      { name: { $regex: term, $options: "i" } },
      { sku: { $regex: term, $options: "i" } },
    ];
  }

  const [products, total] = await Promise.all([
    productModel
      .find(where)
      .sort({ stock: 1, name: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select({ name: 1, slug: 1, sku: 1, stock: 1, images: { $slice: 1 } })
      .populate("category", "name")
      .lean(),
    productModel.countDocuments(where),
  ]);

  res.json({
    success: true,
    data: { products },
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

// GET /inventory/history  (admin) newest first, optionally one product or one reason
export const stockHistoryController = catchAsync(async (req, res) => {
  const { page, limit, product, reason } = req.validated.query;
  const where = {
    ...(product && { product }),
    ...(reason && { reason }),
  };

  const [movements, total] = await Promise.all([
    stockMovementModel
      .find(where)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("product", "name slug")
      .populate("by", "name")
      .lean(),
    stockMovementModel.countDocuments(where),
  ]);

  res.json({
    success: true,
    data: { movements },
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const adjustStockController = catchAsync(async (req, res) => {
  const { id } = req.validated.params;
  const { change, reason, note } = req.body;

  const product = await productModel.findById(id).select("name stock");
  if (!product) throw new AppError("Product not found", 404);

  if (product.stock + change < 0) {
    throw new AppError(
      `Only ${product.stock} in stock: you cannot remove ${-change}`,
      409,
    );
  }
  if (product.stock + change > MAX_STOCK) {
    throw new AppError(`Stock cannot go above ${MAX_STOCK}`, 400);
  }

  // The decrease is atomic (see takeStock): if a sale took the stock in the
  // meantime, this returns null instead of going below zero
  const updated = await adjustStock(id, change, {
    reason,
    by: req.user._id,
    note,
  });
  if (!updated) {
    throw new AppError("Stock just changed. Reload and try again.", 409);
  }

  res.json({
    success: true,
    data: {
      productId: id,
      name: product.name,
      before: updated.stock - change,
      stock: updated.stock,
    },
  });
});
