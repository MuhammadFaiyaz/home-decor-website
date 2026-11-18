import { Router } from "express";
import {
  listCategoriesController,
  adminListCategoriesController,
  getCategoryController,
  updateCategoryController,
  deleteCategoryController,
  createCategoryController,
} from "../controllers/category.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { restrictTo } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createCategoryValidator,
  idParamValidator,
  slugParamValidator,
  updateCategoryValidator,
} from "../validators/category.validator.js";
const categoryRouter = Router();

/**
 * @route   GET /api/v1/categories
 * @desc    List active categories
 * @access  Public
 */
categoryRouter.get("/", listCategoriesController);

/**
 * @route   GET /api/v1/categories/admin/list
 * @desc    List all categories including inactive
 * @access  Admin
 */
categoryRouter.get(
  "/admin/list",
  protect,
  restrictTo("admin"),
  adminListCategoriesController,
);

/**
 * @route   GET /api/v1/categories/:slug
 * @desc    Get one active category
 * @access  Public
 * @errors  404 not found
 */
categoryRouter.post(
  "/:slug",
  validate(slugParamValidator),
  getCategoryController,
);

/**
 * @route   POST /api/v1/categories
 * @desc    Create a category
 * @access  Admin
 * @body    { name, description?, image? }
 * @errors  400 validation | 401 | 403 | 409 name exists
 */
categoryRouter.post(
  "/",
  protect,
  restrictTo("admin"),
  validate(createCategoryValidator),
  createCategoryController
);

/**
 * @route   PATCH /api/v1/categories/:id
 * @desc    Update a category (slug never changes)
 * @access  Admin
 */
categoryRouter.patch(
  "/:id",
  protect,
  restrictTo("admin"),
  validate(updateCategoryValidator),
  updateCategoryController,
);

/**
 * @route   DELETE /api/v1/categories/:id
 * @desc    Delete a category that has no products
 * @access  Admin
 * @errors  404 | 409 category has products
 */
categoryRouter.delete(
  "/:id",
  protect,
  restrictTo("admin"),
  validate(idParamValidator),
  deleteCategoryController,
);
export default categoryRouter;
