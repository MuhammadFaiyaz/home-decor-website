import { Router } from "express";
import {
  adjustStockController,
  inventorySummaryController,
  listInventoryController,
  stockHistoryController,
} from "../controllers/inventory.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { restrictTo } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  adjustStockValidator,
  listInventoryValidator,
  stockHistoryValidator,
} from "../validators/inventory.validator.js";

const inventoryRouter = Router();

// Every route here needs a signed-in admin
inventoryRouter.use(protect, restrictTo("admin"));

/** @route GET /api/v1/inventory/summary  @desc Counts: out of stock, low stock, active products */
inventoryRouter.get("/summary", inventorySummaryController);

/**
 * @route   GET /api/v1/inventory/products
 * @desc    Active products, lowest stock first
 * @query   page, limit (max 50), filter (attention|out|all), q (name or SKU)
 */
inventoryRouter.get(
  "/products",
  validate(listInventoryValidator),
  listInventoryController,
);

/**
 * @route   GET /api/v1/inventory/history
 * @desc    Stock changes with their reasons, newest first
 * @query   page, limit (max 50), product (id), reason
 */
inventoryRouter.get(
  "/history",
  validate(stockHistoryValidator),
  stockHistoryController,
);

/**
 * @route   POST /api/v1/inventory/products/:id/adjust
 * @desc    Add or remove stock by hand, with a required reason
 * @body    { change (+10 or -2), reason (restock|damaged|returned|correction), note? }
 * @errors  400 validation | 404 | 409 would go below zero
 */
inventoryRouter.post(
  "/products/:id/adjust",
  validate(adjustStockValidator),
  adjustStockController,
);

export default inventoryRouter;
