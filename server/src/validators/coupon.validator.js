import { z } from "zod";
import { objectId } from "./category.validator.js";

const couponShape = {
  code: z
    .string({ error: "Coupon code is required" })
    .trim()
    .min(2, "Code must be at least 2 characters")
    .max(30, "Code must be at most 30 characters")
    .transform((v) => v.toUpperCase()),
  type: z.enum(["percentage", "fixed"], {
    error: "Type must be either 'percentage' or 'fixed'",
  }),
  value: z.coerce
    .number({ error: "Discount value is required" })
    .min(1, "Discount value must be at least 1"),
  minOrderAmount: z.coerce.number().min(0).optional(),
  maxDiscount: z.coerce.number().min(0).nullable().optional(),
  category: objectId.nullable().optional(),
  expiresAt: z.coerce.date().nullable().optional(),
  usageLimit: z.coerce.number().int().min(1).nullable().optional(),
  isActive: z.boolean().optional(),
};

export const idParamValidator = z.object({
  params: z.object({ id: objectId }),
});

// Preview only: final order creation must recompute subtotal & discount on the server
export const validateCouponValidator = z.object({
  body: z.object({
    code: couponShape.code,
    subtotal: z.coerce
      .number({ error: "Subtotal is required" })
      .min(0, "Subtotal must be a non-negative number"),
  }),
});

export const createCouponValidator = z.object({
  body: z.object(couponShape).superRefine((data, ctx) => {
    if (data.type === "percentage" && data.value > 100) {
      ctx.addIssue({
        code: "custom",
        path: ["value"],
        message: "Percentage discount cannot exceed 100",
      });
    }
  }),
});

export const updateCouponValidator = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object(couponShape)
    .partial()
    .refine((data) => Object.keys(data).length > 0, "Nothing to update")
    .superRefine((data, ctx) => {
      const hasType = data.type !== undefined;
      const hasValue = data.value !== undefined;
      if (hasType !== hasValue) {
        ctx.addIssue({
          code: "custom",
          path: ["value"],
          message:
            "Both type and value must be provided together when updating discount rules",
        });
      }
      if (
        data.type === "percentage" &&
        data.value !== undefined &&
        data.value > 100
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["value"],
          message: "Percentage discount cannot exceed 100",
        });
      }
    }),
});
