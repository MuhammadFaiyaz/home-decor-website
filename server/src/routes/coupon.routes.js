import { Router } from "express";
import {
  listCouponsController,
  createCouponController,
  updateCouponController,
  deleteCouponController,
  validateCouponController,
} from "../controllers/coupon.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { restrictTo } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createCouponValidator,
  updateCouponValidator,
  validateCouponValidator,
  idParamValidator,
} from "../validators/coupon.validator.js";

const couponRouter = Router();

/**
 * @route   POST /api/v1/coupons/validate
 * @desc    Validate a coupon code at checkout and calculate discount
 * @access  Public
 * @body    { code, subtotal }
 * @errors  400 expired/limit/min order | 404 invalid code
 */
couponRouter.post(
  "/validate",
  validate(validateCouponValidator),
  validateCouponController,
);

/**
 * @route   GET /api/v1/coupons
 * @desc    List all coupons including inactive
 * @access  Admin
 */
couponRouter.get(
  "/",
  protect,
  restrictTo("admin"),
  listCouponsController,
);

/**
 * @route   POST /api/v1/coupons
 * @desc    Create a coupon
 * @access  Admin
 * @body    { code, type, value, minOrderAmount?, maxDiscount?, category?, expiresAt?, usageLimit?, isActive? }
 * @errors  400 validation | 401 | 403 | 409 code exists
 */
couponRouter.post(
  "/",
  protect,
  restrictTo("admin"),
  validate(createCouponValidator),
  createCouponController,
);

/**
 * @route   PATCH /api/v1/coupons/:id
 * @desc    Update a coupon
 * @access  Admin
 */
couponRouter.patch(
  "/:id",
  protect,
  restrictTo("admin"),
  validate(updateCouponValidator),
  updateCouponController,
);

/**
 * @route   DELETE /api/v1/coupons/:id
 * @desc    Delete a coupon
 * @access  Admin
 * @errors  404 not found
 */
couponRouter.delete(
  "/:id",
  protect,
  restrictTo("admin"),
  validate(idParamValidator),
  deleteCouponController,
);

export default couponRouter;
