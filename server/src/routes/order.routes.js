import { Router } from "express";
import {
  createOrderController,
  addOrderNoteController,
  adminGetOrderController,
  adminListOrdersController,
  adminOrderStatsController,
  cancelOrderController,
  removeOrderController,
  setOrderStatusController,
} from "../controllers/order.controller.js";
import { optionalAuth, protect } from "../middleware/auth.middleware.js";
import { orderLimiter } from "../middleware/rateLimiter.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { idParamValidator } from "../validators/category.validator.js";
import {
  addOrderNoteValidator,
  adminListOrdersValidator,
  cancelOrderValidator,
  createOrderValidator,
  removeOrderValidator,
  setOrderStatusValidator,
} from "../validators/order.validator.js";
import { restrictTo } from "../middleware/role.middleware.js";

const orderRouter = Router();

/**
 * @route   POST /api/v1/orders
 * @desc    Place a Cash on Delivery order (guest or logged in)
 * @access  Public (a valid token links the order to the account)
 * @body    { customer: { name, phone, email? }, shippingAddress: { district, area, address, note? },
 *            items: [{ productId, qty }], idempotencyKey }
 * @returns 201 { success, data: { order } }  (200 with the same shape if the key was already used)
 * @errors  400 validation | 401 bad token | 409 cart changed (errors lists the items) | 429
 */
orderRouter.post(
  "/",
  orderLimiter,
  optionalAuth,
  validate(createOrderValidator),
  createOrderController,
);

// ----- Admin: every route below needs a signed-in admin -----
orderRouter.use("/admin", protect, restrictTo("admin"));

/**
 * @route   GET /api/v1/orders/admin/list
 * @query   page, limit (max 50), status, q (order number, name or phone), from, to (YYYY-MM-DD, Bangladesh time)
 */
orderRouter.get(
  "/admin/list",
  validate(adminListOrdersValidator),
  adminListOrdersController,
);

/**
 * @route GET /api/v1/orders/admin/stats
 * @desc Order count per status
 */
orderRouter.get("/admin/stats", adminOrderStatsController);

/**
 * @route GET /api/v1/orders/admin/:id
 * @desc One order with internal notes
 */
orderRouter.get(
  "/admin/:id",
  validate(idParamValidator),
  adminGetOrderController,
);

/**
 * @route   PATCH /api/v1/orders/admin/:id/status
 * @desc    Move one step forward or back (pending, confirmed, delivered)
 * @body    { status }
 * @errors  404 | 409 not an adjacent step, cancelled order, or changed meanwhile
 */
orderRouter.patch(
  "/admin/:id/status",
  validate(setOrderStatusValidator),
  setOrderStatusController,
);

/**
 * @route   POST /api/v1/orders/admin/:id/cancel
 * @desc    Cancel a pending or confirmed order and return its stock
 * @body    { reason, note? }
 */
orderRouter.post(
  "/admin/:id/cancel",
  validate(cancelOrderValidator),
  cancelOrderController,
);

/**
 * @route POST /api/v1/orders/admin/:id/notes
 * @body { text }
 * @desc Internal note, max 50 per order
 */
orderRouter.post(
  "/admin/:id/notes",
  validate(addOrderNoteValidator),
  addOrderNoteController,
);

/**
 * @route   DELETE /api/v1/orders/admin/:id?confirm=PUR-...
 * @desc    Permanently remove a pending, confirmed or cancelled order
 * @errors  400 order number does not match | 409 delivered order
 */
orderRouter.delete(
  "/admin/:id",
  validate(removeOrderValidator),
  removeOrderController,
);

export default orderRouter;
