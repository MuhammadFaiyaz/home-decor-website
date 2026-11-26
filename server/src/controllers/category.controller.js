import categoryModel from "../models/category.model.js";
import productModel from "../models/product.model.js";
import AppError from "../utils/AppError.js";
import catchAsync from "../utils/catchAsync.js";
import { uniqueSlug } from "../utils/slug.js";
import { deleteImages, removedIds } from '../utils/imagekit.js';

// GET /categories  (public, active only)
export const listCategoriesController = catchAsync(async (req, res) => {
  const categories = await categoryModel
    .find({ isActive: true })
    .sort({ name: 1 })
    .select("-__v")
    .lean();

  res.json({ success: true, data: {categories} });
});

// GET /categories/admin/list (admin, includes inactive)
export const adminListCategoriesController = catchAsync(async (req, res) => {
  const categories = await categoryModel
    .find()
    .sort({ name: 1 })
    .select("-__v")
    .lean();

  res.json({ success: true, data: {categories} });
});

// GET /categories/:slug (public)
export const getCategoryController = catchAsync(async (req, res) => {
  const category = await categoryModel.findOne({
    slug: req.validated.params.slug,
    isActive: true,
  }).lean();
  if (!category) throw new AppError("Category not found", 404);
  res.json({ success: true, data: { category } });
});

// POST /categories (admin)
export const createCategoryController = catchAsync(async (req, res) => {
  const slug = await uniqueSlug(categoryModel, req.body.name);
  const category = await categoryModel.create({
    ...req.body,
    slug,
  });
  res.status(201).json({ success: true, data: { category } });
});

// PATCH /categories/:id (admin, slug never changes)
export const updateCategoryController = catchAsync(async (req, res) => {
  const category = await categoryModel.findById(req.validated.params.id);
  if (!category) throw new AppError("Category not found", 404);

  const before = [category.image?.publicId]
  Object.assign(category, req.body);
  await category.save(); // runs validation; slug is immutable

  const after = [category.image?.publicId]
  void deleteImages(removedIds(before, after))
  res.json({ success: true, data: { category } });
});

// DELETE /categories/:id (admin)
export const deleteCategoryController = catchAsync(async (req, res) => {
  const { id } = req.validated.params;
  const inUse = await productModel.exists({ category: id });
  if (inUse) {
    throw new AppError(
      "This category has products. Deactivate it instead, or move its products first.",
      409,
    );
  }
  const category = await categoryModel.findByIdAndDelete(id);
  if (!category) throw new AppError("Category not found", 404);
  res.json({ success: true, message: "Category deleted" });
});
