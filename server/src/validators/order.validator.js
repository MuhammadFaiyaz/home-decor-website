import { z } from "zod";
import { DISTRICTS } from "../config/shipping.js";
import { cartItemsSchema } from "./cart.validator.js";
import { CANCEL_REASONS } from "../config/orderRules.js";
import { ORDER_STATUSES } from "../models/order.model.js";
import { objectId } from "./category.validator.js";

// Accepts 01712345678, +8801712345678, 8801712345678, "017 1234-5678"
const phone = z
  .string({ error: "Phone number is required" })
  .trim()
  .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+88|88)(?=01)/, ""))
  .pipe(
    z
      .string()
      .regex(/^01[3-9]\d{8}$/, "Enter a valid Bangladeshi mobile number"),
  );

// Optional: an empty string becomes undefined
const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .optional()
  .transform((v) => v || undefined)
  .pipe(z.email("Enter a valid email").optional());

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
  .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date");

export const adminListOrdersValidator = z.object({
  query: z
    .object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(20),
      status: z.enum(ORDER_STATUSES).optional(),
      q: z.string().trim().max(60).optional(),
      from: dateOnly.optional(),
      to: dateOnly.optional(),
    })
    .refine((q) => !q.from || !q.to || q.from <= q.to, {
      message: "From date must not be after To date",
      path: ["from"],
    }),
});

export const setOrderStatusValidator = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    status: z.enum(["pending", "confirmed", "delivered"], {
      error: "Choose a valid status",
    }),
  }),
});

export const cancelOrderValidator = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    reason: z.enum(Object.keys(CANCEL_REASONS), {
      error: "Choose a reason",
    }),
    note: z.string().trim().max(200).optional(),
  }),
});

export const addOrderNoteValidator = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    text: z
      .string({ error: "Note is required" })
      .trim()
      .min(1, "Note is empty")
      .max(500, "Note is too long"),
  }),
});

// The admin must send the order number again: a wrong click cannot remove an order
export const removeOrderValidator = z.object({
  params: z.object({ id: objectId }),
  query: z.object({
    confirm: z
      .string({ error: "Type the order number to confirm" })
      .trim()
      .toUpperCase()
      .regex(/^PUR-\d{6}-\d{4}$/, "Invalid order number"),
  }),
});

export const createOrderValidator = z.object({
  body: z.object({
    customer: z.object({
      name: z
        .string({ error: "Name is required" })
        .trim()
        .min(2, "Name is too short")
        .max(60),
      phone,
      email,
    }),
    shippingAddress: z.object({
      district: z.enum(DISTRICTS, { error: "Select a district" }),
      area: z.string({ error: "Area is required" }).trim().min(2).max(80),
      address: z
        .string({ error: "Address is required" })
        .trim()
        .min(10, "Please enter the full address")
        .max(300),
      note: z.string().trim().max(300).optional(),
    }),
    items: cartItemsSchema,
    expectedCourierFee: z.number().int().min(0),
    expectedSubtotal: z.number().int().min(0),
    idempotencyKey: z
      .string({ error: "Missing request key" })
      .min(16)
      .max(64)
      .regex(/^[A-Za-z0-9-]+$/),
  }),
});
