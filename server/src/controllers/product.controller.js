import categoryModel from "../models/category.model.js";
import productModel from "../models/product.model.js";
import AppError from "../utils/AppError.js";
import catchAsync from "../utils/catchAsync.js";
import { uniqueSlug } from "../utils/slug.js";
import { deleteImages, removedIds } from "../utils/imagekit.js";
import orderModel from "../models/order.model.js";
import stockMovementModel from "../models/stockMovement.model.js";
import { writeAudit } from "../utils/audit.js";
import { getBestSellerIds, withBestSeller } from "../utils/bestSellers.js";

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
  name_asc: { name: 1, _id: 1 },
};

// Returns null when the requested category does not exist (empty result)
const buildFilter = async (q, { admin = false } = {}) => {
  const filter = {};

  if (!admin) filter.isActive = true;
  else if (q.isActive) filter.isActive = q.isActive === "true";

  if (q.category) {
    const category = await categoryModel
      .findOne({
        slug: q.category,
        ...(admin
          ? {}
          : {
              isActive: true,
            }),
      })
      .select("_id");

    if (!category) return null;
    filter.category = category._id;
  }

  if (!admin && !q.category) {
    const activeIds = await categoryModel
      .find({ isActive: true })
      .distinct("_id");
    filter.category = { $in: activeIds };
  }

  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    filter.price = {};
    if (q.minPrice !== undefined) filter.price.$gte = q.minPrice;
    if (q.maxPrice !== undefined) filter.price.$lte = q.maxPrice;
  }
  if (q.inStock === "true") filter.stock = { $gt: 0 };
  if (q.inStock === "false") filter.stock = 0;
  if (q.featured) filter.isFeatured = true;
  // Only products with a real discount: original price higher than the price
  if (q.sale)
    filter.$expr = {
      $gt: ["$compareAtPrice", "$price"],
    }; /*$expr index ব্যবহার করে না, তাই হাজার হাজার পণ্যে ধীর হবে। এখন সমস্যা নেই। পরে পণ্য অনেক বাড়লে discountPercent নামে একটা ঘর (সেভের সময় হিসাব করা) বানিয়ে তাতে index দেব। */
  if (q.q) filter.$text = { $search: q.q };

  return filter;
};

const listProducts = async (query, options) => {
  const { page, limit, sort } = query;
  const filter = await buildFilter(query, options);

  if (filter === null) {
    return {
      products: [],
      meta: { page, limit, total: 0, totalPages: 0 },
    };
  }

  const [products, total] = await Promise.all([
    productModel
      .find(filter)
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-description -__v") // lists do not need the long text
      .populate("category", "name slug")
      .lean(),
    productModel.countDocuments(filter),
  ]);

  return {
    products,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

// GET /products  (public)
export const listProductsController = catchAsync(async (req, res) => {
  const [{ products, meta }, ids] = await Promise.all([
    listProducts(req.validated.query),
    getBestSellerIds(),
  ]);
  res.json({
    success: true,
    data: { products: products.map((p) => withBestSeller(p, ids)) },
    meta,
  });
});

// GET /products/admin/list  (admin, includes inactive)
export const adminListProductsController = catchAsync(async (req, res) => {
  const { products, meta } = await listProducts(req.validated.query, {
    admin: true,
  });
  res.json({ success: true, data: { products }, meta });
});

// GET /products/admin/:id  (admin, for the edit form)
export const adminGetProductController = catchAsync(async (req, res) => {
  const product = await productModel
    .findById(req.validated.params.id)
    .populate("category", "name slug");

  if (!product) throw new AppError("Product not found", 404);
  res.json({ success: true, data: { product } });
});

// GET /products/:slug  (public)
export const getProductController = catchAsync(async (req, res) => {
  const product = await productModel
    .findOne({
      slug: req.validated.params.slug,
      isActive: true,
    })
    .populate("category", "name slug isActive");

  if (!product || !product.category?.isActive)
    throw new AppError("Product not found", 404);

  const ids = await getBestSellerIds();
  res.json({
    success: true,
    data: { product: withBestSeller(product.toJSON(), ids) },
  });
});

const assertCategoryUsable = async (categoryId) => {
  const exists = await categoryModel.exists({
    _id: categoryId,
    isActive: true,
  });
  if (!exists)
    throw new AppError("Selected category does not exist or is inactive", 400);
};
// POST /products  (admin)
export const createProductController = catchAsync(async (req, res) => {
  await assertCategoryUsable(req.body.category);
  const slug = await uniqueSlug(productModel, req.body.name);
  const product = await productModel.create({
    ...req.body,
    sku: req.body.sku || undefined,
    slug,
  });

  res.status(201).json({ success: true, data: { product } });
});

// PATCH /products/:id  (admin)
export const updateProductController = catchAsync(async (req, res) => {
  const product = await productModel.findById(req.validated.params.id);
  if (!product) throw new AppError("Product not found", 404);
  if (req.body.category) await assertCategoryUsable(req.body.category);

  const before = product.images.map((img) => img.publicId);

  const { sku, ...rest } = req.body;
  Object.assign(product, rest);
  if (sku !== undefined) product.sku = sku || undefined;
  await product.save(); // validators run here, including compareAtPrice > price

  // Delete images the admin removed or replaced (after a successful save)
  const after = product.images.map((img) => img.publicId);
  void deleteImages(removedIds(before, after));

  res.json({ success: true, data: { product } });
});

// DELETE /products/:id  (admin, soft delete)
export const deleteProductController = catchAsync(async (req, res) => {
  const product = await productModel.findById(req.validated.params.id);
  if (!product) throw new AppError("Product not found", 404);

  product.isActive = false;
  await product.save();
  res.json({ success: true, message: "Product deactivated" });
});

// ----- Permanent delete -----

// One place decides what blocks a delete: the check and the delete both use it
const getDeleteBlockers = async (product) => {
  const [orderCount, historyCount] = await Promise.all([
    orderModel.countDocuments({ "items.product": product._id }),
    stockMovementModel.countDocuments({ product: product._id }),
  ]);

  const blockers = [];
  if (product.isActive) {
    blockers.push({
      code: "active",
      message: `This product is in ${orderCount} ${orderCount === 1 ? "order" : "orders"}. Orders and reports refer to it, so it cannot be deleted. Keep it deactivated instead.`,
    });
  }

  if (product.stock > 0) {
    blockers.push({
      code: "stock",
      message: `${product.stock} ${product.stock === 1 ? "unit is" : "units are"} still in stock. Set the stock to 0 first (Inventory, Adjust, reason Damaged or Correction), so the stock history shows where they went.`,
    });
  }

  if (orderCount > 0) {
    blockers.push({
      code: "orders",
      message: `This product is in ${orderCount} ${orderCount === 1 ? "order" : "orders"}. Orders and reports refer to it, so it cannot be deleted. Keep it deactivated instead or delete it after the order delivered.`,
    });
  }

  return { blockers, orderCount, historyCount };
};

// GET /products/admin/:id/delete-check  (admin)
// Shown in the delete dialog before anything is deleted
export const productDeleteCheckController = catchAsync(async (req, res) => {
  const product = await productModel
    .findById(req.validated.params.id)
    .select("name sku stock isActive images");
  if (!product) throw new AppError("Product not found", 404);

  const { blockers, orderCount, historyCount } =
    await getDeleteBlockers(product);

  res.json({
    success: true,
    data: {
      product: {
        _id: product._id,
        name: product.name,
        sku: product.sku ?? null,
        stock: product.stock,
        isActive: product.isActive,
      },
      imageCount: product.images.length,
      historyCount,
      orderCount,
      canDelete: blockers.length === 0,
      blockers,
    },
  });
});

// DELETE /products/admin/:id?confirm=<product name>  (admin, permanent)
export const permanentDeleteProductController = catchAsync(async (req, res) => {
  const { id } = req.validated.params;
  const { confirm } = req.validated.query;

  const product = await productModel.findById(id);
  if (!product) throw new AppError("Product not found", 404);

  if (confirm !== product.name) {
    throw new AppError("The name you typed does not match this product", 400);
  }

  const { blockers, orderCount, historyCount } =
    await getDeleteBlockers(product);
  if (blockers.length) {
    const error = new AppError(blockers[0].message, 409);
    error.errors = blockers.map((b) => ({ field: b.code, message: b.message }));
    throw error;
  }

  // The filter repeats the rules, so a change in the last moment stops the delete
  const deleted = await productModel.findOneAndDelete({
    _id: id,
    isActive: false,
    stock: 0,
  });
  if (!deleted) {
    throw new AppError(
      "This product just changed. Reload and check again.",
      409,
    );
  }

  await writeAudit({
    action: "product.deleted",
    targetType: "Product",
    targetId: deleted._id,
    targetName: deleted.name,
    by: req.user._id,
    byName: req.user.name,
    details: {
      sku: deleted.sku ?? null,
      price: deleted.price,
      imageCount: deleted.images.length,
      stockHistoryRows: historyCount,
      ordersContaining: orderCount, // always 0 here: a delete is refused otherwise
    },
  });

  // Remove its pictures from ImageKit (after the database delete succeeded)
  void deleteImages(deleted.images.map((img) => img.publicId).filter(Boolean));

  res.json({ success: true, message: "Product deleted" });
});
