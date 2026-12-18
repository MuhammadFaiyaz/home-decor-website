import { Router } from "express";
import { createOrderController } from "../controllers/order.controller.js";
import { optionalAuth } from "../middleware/auth.middleware.js";
import { orderLimiter } from "../middleware/rateLimiter.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { createOrderValidator } from "../validators/order.validator.js";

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

export default orderRouter;
