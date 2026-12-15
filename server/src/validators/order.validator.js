import { z } from "zod";
import { DISTRICTS } from "../config/shipping.js";
import { cartItemsSchema } from "./cart.validator.js";
import { ORDER_STATUSES } from "../models/order.model.js";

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
    idempotencyKey: z
      .string({ error: "Missing request key" })
      .min(16)
      .max(64)
      .regex(/^[A-Za-z0-9-]+$/),
  }),
});

export const listMyOrdersValidator = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(30).default(10),
    status: z.enum(ORDER_STATUSES).optional(),
  }),
});

export const orderNumberParamValidator = z.object({
  params: z.object({
    orderNumber: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^PUR-\d{6}-\d{4}$/, "Invalid order number"),
  }),
});

export const trackOrderValidator = z.object({
  body: z.object({
    orderNumber: z
      .string({ error: "Order number is required" })
      .trim()
      .toUpperCase()
      .regex(/^PUR-\d{6}-\d{4}$/, "Enter a valid order number"),
    phone,
  })
})