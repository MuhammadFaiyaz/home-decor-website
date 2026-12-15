import { z } from "zod";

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

export const trackOrderSchema = z.object({
  orderNumber: z
    .string({ error: "Order number is required" })
    .trim()
    .toUpperCase()
    .regex(/^PUR-\d{6}-\d{4}$/, "Enter a valid order number"),
  phone: bdPhone,
});