import { Router } from "express";
import {
  createOrderController,
  listMyOrdersController,
  getMyOrderController,
  trackOrderController,
} from "../controllers/order.controller.js";
import { optionalAuth, protect } from "../middleware/auth.middleware.js";
import { orderLimiter, trackLimiter } from "../middleware/rateLimiter.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createOrderValidator,
  listMyOrdersValidator,
  orderNumberParamValidator,
  trackOrderValidator,
} from "../validators/order.validator.js";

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

/**
 * @route   GET /api/v1/orders/my
 * @desc    The signed-in customer's orders, newest first
 * @access  Private
 * @query   page, limit (max 30), status (pending|confirmed|shipped|delivered|cancelled)
 * @returns 200 { success, data: { orders }, meta: { page, limit, total, totalPages } }
 */
orderRouter.get("/my", protect, validate(listMyOrdersValidator), listMyOrdersController);

/**
 * @route   GET /api/v1/orders/my/:orderNumber
 * @desc    One of the customer's own orders, with its status history
 * @access  Private
 * @errors  404 not found (also for another customer's order)
 */
orderRouter.get(
  "/my/:orderNumber",
  protect,
  validate(orderNumberParamValidator),
  getMyOrderController,
);

/**
 * @route   POST /api/v1/orders/track
 * @desc    Guest order tracking by order number and phone number
 * @access  Public (strict rate limit)
 * @body    { orderNumber, phone }
 * @errors  400 validation | 404 not found | 429
 */
orderRouter.post(
  "/track",
  trackLimiter,
  validate(trackOrderValidator),
  trackOrderController,
);

export default orderRouter;
