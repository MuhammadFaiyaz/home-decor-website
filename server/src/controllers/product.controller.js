import categoryModel from "../models/category.model.js";
import productModel from "../models/product.model.js";
import AppError from "../utils/AppError.js";
import catchAsync from "../utils/catchAsync.js";
import { uniqueSlug } from "../utils/slug.js";
import { deleteImages, removedIds } from "../utils/imagekit.js";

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
  const { products, meta } = await listProducts(req.validated.query);
  res.json({ success: true, data: { products }, meta });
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

  res.json({ success: true, data: { product } });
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
