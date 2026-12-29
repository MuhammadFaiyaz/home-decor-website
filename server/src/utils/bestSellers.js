import {
  BEST_SELLER_CACHE_MS,
  BEST_SELLER_DAYS,
  BEST_SELLER_LIMIT,
  BEST_SELLER_MIN_UNITS,
} from "../config/bestSeller.js";
import categoryModel from "../models/category.model.js";
import orderModel from "../models/order.model.js";
import productModel from "../models/product.model.js";

const DAY = 24 * 60 * 60 * 1000;

const compute = async () => {
  const activeCategories = await categoryModel
    .find({ isActive: true })
    .distinct("_id");

  const rows = await orderModel.aggregate([
    {
      $match: {
        status: "delivered",
        deliveredAt: { $gte: new Date(Date.now() - BEST_SELLER_DAYS * DAY) },
      },
    },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        units: { $sum: "$items.qty" },
        revenue: { $sum: { $multiply: ["$items.price", "$items.qty"] } },
      },
    },
    { $match: { units: { $gte: BEST_SELLER_MIN_UNITS } } },
    {
      $lookup: {
        from: productModel.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: "$product" },
    // Hidden products give their place to the next one
    {
      $match: {
        "product.isActive": true,
        "product.category": { $in: activeCategories },
      },
    },
    { $sort: { units: -1, revenue: -1, "product.name": 1, _id: 1 } },
    { $limit: BEST_SELLER_LIMIT },
  ]);

  return new Set(rows.map((r) => String(r._id)));
};

// The promise is cached, so parallel requests share one query
let cache = { at: 0, promise: null };

export const getBestSellerIds = () => {
  if (!cache.promise || Date.now() - cache.at > BEST_SELLER_CACHE_MS) {
    cache = {
      at: Date.now(),
      // A failed report must never break the product pages
      promise: compute().catch((err) => {
        console.error("Best sellers failed:", err);
        cache.promise = null;
        return new Set();
      }),
    };
  }
  return cache.promise;
};

export const withBestSeller = (product, ids) => ({
  ...product,
  isBestSeller: ids.has(String(product._id)),
});