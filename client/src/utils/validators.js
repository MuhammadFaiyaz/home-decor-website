import { z } from "zod";
import { takaToPaisa } from "./money.js";
import { isCommonPassword } from "./commonPasswords.js";

// ---------------*****-------------
const email = z
  .string({ error: "Email is required" })
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email").max(254));

const password = z
  .string({ error: "Password is required" })
  .min(8, "Password must be at least 8 characters")
  .refine(
    (v) => new TextEncoder().encode(v).length <= 72,
    "Password is too long",
  )
  .refine(
    (v) => !isCommonPassword(v),
    "This password is too common. Choose a different one.",
  );

export const loginSchema = z.object({
  email,
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required"),
});

export const signupSchema = z
  .object({
    name: z
      .string({ error: "Name is required" })
      .trim()
      .min(3, "Name must be at least 3 characters")
      .max(60, "Name is too long"),
    email,
    password,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(3, "Name must be at least 3 characters")
    .max(60, "Name is too long"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    password,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.password, {
    message: "Choose a password different from the current one",
    path: ["password"],
  });

const bdPhone = z
  .string({ error: "Phone number is required" })
  .trim()
  .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+88|88)(?=01)/, ""))
  .pipe(
    z
      .string()
      .regex(/^01[3-9]\d{8}$/, "Enter a valid Bangladeshi mobile number"),
  );

// Email is optional here: an empty string is allowed
const optionalEmail = z
  .string()
  .trim()
  .toLowerCase()
  .refine(
    (v) => v === "" || z.email().safeParse(v).success,
    "Enter a valid email",
  );

export const checkoutSchema = z.object({
  customer: z.object({
    name: z
      .string({ error: "Name is required" })
      .trim()
      .min(2, "Name is too short")
      .max(60, "Name is too long"),
    phone: bdPhone,
    email: optionalEmail,
  }),
  shippingAddress: z.object({
    district: z.string().min(1, "Select a district"),
    area: z
      .string({ error: "Area is required" })
      .trim()
      .min(2, "Area is required")
      .max(80),
    address: z
      .string({ error: "Address is required" })
      .trim()
      .min(10, "Please enter the full address")
      .max(300),
    note: z.string().trim().max(300, "Note is too long"),
  }),
});

const TAKA_PATTERN = /^\d+(\.\d{1,2})?$/;
const TAKA_MESSAGE = "Enter an amount like 1499 or 1499.50";

const productFields = {
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(3, "Name must be at least 3 characters")
    .max(120, "Name is too long"),
  description: z
    .string({ error: "Description is required" })
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description is too long"),
  price: z
    .string({ error: "Price is required" })
    .trim()
    .regex(TAKA_PATTERN, TAKA_MESSAGE)
    .transform(takaToPaisa)
    .refine((v) => v > 0, "Price must be more than 0")
    .refine((v) => v <= 1_000_000_000, "Price is too high"),
  // Empty means "no original price"
  compareAtPrice: z
    .string()
    .trim()
    .refine((v) => v === "" || TAKA_PATTERN.test(v), TAKA_MESSAGE)
    .transform((v) => (v === "" ? null : takaToPaisa(v))),
  category: z.string().min(1, "Choose a category"),
  sku: z.string().trim().max(50, "SKU is too long"),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
};

const stockField = z
  .string({ error: "Stock is required" })
  .trim()
  .regex(/^\d+$/, "Enter a whole number")
  .transform(Number)
  .refine((v) => v <= 100_000, "At most 100,000");

// Stock exists only when creating: later changes go through Inventory
export const productSchema = (isEdit) =>
  z
    .object(isEdit ? productFields : { ...productFields, stock: stockField })
    .refine((d) => d.compareAtPrice === null || d.compareAtPrice > d.price, {
      message: "Original price must be higher than the price",
      path: ["compareAtPrice"],
    });