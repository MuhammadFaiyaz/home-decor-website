import { Router } from "express";
import { quoteLimiter } from "../middleware/rateLimiter.middleware.js";
import { quoteCartController } from "../controllers/cart.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import { quoteCartValidator } from "../validators/cart.validator.js";

const cartRouter = Router();

/**
 * @route   POST /api/v1/cart/quote
 * @desc    Check cart lines against the database: real prices, real stock, availability
 * @access  Public
 * @limit   30 per minute per IP
 * @body    { items: [{ productId: string, qty: number }] }  (max 50 lines)
 * @returns 200 { success, data: { lines, subtotal } }
 *          line.status is ok | reduced | soldOut | unavailable
 */
cartRouter.post("/quote", quoteLimiter, validate(quoteCartValidator), quoteCartController)

export default cartRouter