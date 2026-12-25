import { Router } from "express";
import {
  listProductsController,
  adminListProductsController,
  adminGetProductController,
  getProductController,
  createProductController,
  updateProductController,
  deleteProductController,
  productDeleteCheckController,
  permanentDeleteProductController,
} from "../controllers/product.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { restrictTo } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createProductValidator,
  listProductsValidator,
  updateProductValidator,
  deleteProductValidator,
} from "../validators/product.validator.js";
import {
  idParamValidator,
  slugParamValidator,
} from "../validators/category.validator.js";

const productRouter = Router();

/**
 * @route   GET /api/v1/products
 * @desc    List active products with pagination, filters and sorting
 * @access  Public
 * @query   page, limit (max 50), category (slug), q (search), minPrice, maxPrice (paisa),
 *          inStock (true|false), featured (true), sort (newest|price_asc|price_desc|name_asc)
 * @returns 200 { success, data: { products }, meta: { page, limit, total, totalPages } }
 */
productRouter.get("/", validate(listProductsValidator), listProductsController);

/**
 * @route   GET /api/v1/products/admin/list
 * @desc    List all products including inactive (same query options, plus isActive)
 * @access  Admin
 * @notice Admin routes come BEFORE '/:slug' so "admin" is not treated as a slug
 */
productRouter.get(
  "/admin/list",
  protect,
  restrictTo("admin"),
  validate(listProductsValidator),
  adminListProductsController,
);

/**
 * @route   GET /api/v1/products/admin/:id
 * @desc    Get one product by id (for the edit form)
 * @access  Admin
 */
productRouter.get(
  "/admin/:id",
  protect,
  restrictTo("admin"),
  validate(idParamValidator),
  adminGetProductController,
);

/**
 * @route   GET /api/v1/products/admin/:id/delete-check
 * @desc    What blocks deleting this product, and what a delete would affect
 * @access  Admin
 */
productRouter.get(
  "/admin/:id/delete-check",
  protect,
  restrictTo("admin"),
  validate(idParamValidator),
  productDeleteCheckController,
);

/**
 * @route   GET /api/v1/products/:slug
 * @desc    Get one active product
 * @access  Public
 * @errors  404 not found
 */
productRouter.get("/:slug", validate(slugParamValidator), getProductController);

/**
 * @route   POST /api/v1/products
 * @desc    Create a product
 * @access  Admin
 * @body    { name, description, price (paisa), category (id), compareAtPrice?, images?, stock?, sku?, isFeatured? }
 * @errors  400 validation | 401 | 403 | 409 sku exists
 */
productRouter.post(
  "/",
  protect,
  restrictTo("admin"),
  validate(createProductValidator),
  createProductController,
);

/**
 * @route   PATCH /api/v1/products/:id
 * @desc    Update any subset of product fields
 * @access  Admin
 */
productRouter.patch(
  "/:id",
  protect,
  restrictTo("admin"),
  validate(updateProductValidator),
  updateProductController,
);

/**
 * @route   DELETE /api/v1/products/:id
 * @desc    Soft delete (isActive = false)
 * @access  Admin
 */
productRouter.delete(
  "/:id",
  protect,
  restrictTo("admin"),
  validate(idParamValidator),
  deleteProductController,
);

/**
 * @route   DELETE /api/v1/products/admin/:id?confirm=<product name>
 * @desc    Permanently delete a product: inactive, stock 0, never ordered
 * @access  Admin
 * @errors  400 name does not match | 404 | 409 a rule blocks it
 */
productRouter.delete(
  "/admin/:id",
  protect,
  restrictTo("admin"),
  validate(deleteProductValidator),
  permanentDeleteProductController,
);
export default productRouter;
