import { body, param } from "express-validator";

const ALLOWED_UPDATE_FIELDS = [
  "code",
  "type",
  "value",
  "minOrderAmount",
  "maxDiscount",
  "category",
  "expiresAt",
  "usageLimit",
  "isActive",
];

export const idParamValidator = [
  param("id").isMongoId().withMessage("Invalid coupon ID"),
];

export const validateCouponValidator = [
  body("code")
    .trim()
    .notEmpty()
    .withMessage("Coupon code is required")
    .isString()
    .isLength({ min: 2, max: 30 })
    .withMessage("Code must be between 2 and 30 characters")
    .toUpperCase(),
  // Note: Only for frontend preview. Always recompute subtotal & discount on order creation.
  body("subtotal")
    .isFloat({ min: 0 })
    .withMessage("Subtotal must be a non-negative number")
    .toFloat(),
];

export const createCouponValidator = [
  body("code")
    .trim()
    .notEmpty()
    .withMessage("Coupon code is required")
    .isLength({ min: 2, max: 30 })
    .withMessage("Code must be between 2 and 30 characters")
    .toUpperCase(),
  body("type")
    .isIn(["percentage", "fixed"])
    .withMessage("Type must be either 'percentage' or 'fixed'"),
  body("value")
    .isFloat({ min: 1 })
    .withMessage("Discount value must be at least 1")
    .toFloat()
    .custom((value, { req }) => {
      if (req.body.type === "percentage" && value > 100) {
        throw new Error("Percentage discount cannot exceed 100");
      }
      return true;
    }),
  body("minOrderAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum order amount must be 0 or more")
    .toFloat(),
  body("maxDiscount")
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage("Max discount must be 0 or more")
    .toFloat(),
  body("category")
    .optional({ nullable: true })
    .isMongoId()
    .withMessage("Invalid category ID"),
  body("expiresAt")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Expiration date must be a valid date")
    .toDate(),
  body("usageLimit")
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage("Usage limit must be at least 1")
    .toInt(),
  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean")
    .toBoolean(),
];

export const updateCouponValidator = [
  ...idParamValidator,
  // 1. Body-level check: require at least one allowed field
  body().custom((bodyData) => {
    const hasAtLeastOneField = ALLOWED_UPDATE_FIELDS.some(
      (field) => bodyData?.[field] !== undefined,
    );
    if (!hasAtLeastOneField) {
      throw new Error("Provide at least one field to update");
    }
    return true;
  }),
  // 2. If either type or value is changed, require both so percentage <= 100 is always enforced
  body().custom((bodyData) => {
    const hasType = bodyData?.type !== undefined;
    const hasValue = bodyData?.value !== undefined;
    if (hasType !== hasValue) {
      throw new Error("Both 'type' and 'value' must be provided together when updating discount rules");
    }
    return true;
  }),
  body("code")
    .optional()
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage("Code must be between 2 and 30 characters")
    .toUpperCase(),
  body("type")
    .optional()
    .isIn(["percentage", "fixed"])
    .withMessage("Type must be either 'percentage' or 'fixed'"),
  body("value")
    .optional()
    .isFloat({ min: 1 })
    .withMessage("Discount value must be at least 1")
    .toFloat()
    .custom((value, { req }) => {
      if (req.body.type === "percentage" && value > 100) {
        throw new Error("Percentage discount cannot exceed 100");
      }
      return true;
    }),
  body("minOrderAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum order amount must be 0 or more")
    .toFloat(),
  body("maxDiscount")
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage("Max discount must be 0 or more")
    .toFloat(),
  body("category")
    .optional({ nullable: true })
    .isMongoId()
    .withMessage("Invalid category ID"),
  body("expiresAt")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Expiration date must be a valid date")
    .toDate(),
  body("usageLimit")
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage("Usage limit must be at least 1")
    .toInt(),
  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean")
    .toBoolean(),
];
