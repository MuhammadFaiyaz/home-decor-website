import { z } from "zod";
import { isCommonPassword } from "../utils/commonPasswords.js";

const email = z
  .string({ error: "Email is required" })
  .trim()
  .toLowerCase()
  .email("Enter a valid email")
  .max(256);
const name = z
  .string({ error: "Name is required" })
  .trim()
  .min(3, "Name must be at least 3 characters")
  .max(60);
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

export const registerValidator = z.object({
  body: z.object({
    name,
    email,
    password,
  }),
});

export const loginValidator = z.object({
  body: z.object({
    email,
    // For login, do not re-check the rules, only that it exists
    password: z
      .string({ error: "Password is required" })
      .min(1, "Password is required"),
  }),
});

const token = z
  .string({ error: "Token is required" })
  .regex(/^[a-f0-9]{64}$/, "Invalid token");

export const forgotPasswordValidator = z.object({
  body: z.object({ email }),
});
export const verifyEmailValidator = z.object({
  body: z.object({ token }),
});
export const resetPasswordValidator = z.object({
  body: z.object({ token, password }),
});

export const updateProfileValidator = z.object({
  body: z.object({ name }),
});

export const changePasswordValidator = z.object({
  body: z
    .object({
      currentPassword: z
        .string({ error: "Current password is required" })
        .min(1, "Current password is required"),
      password,
    })
    .refine((b) => b.currentPassword !== b.password, {
      message: "Choose a password different from the current one",
      path: ["password"],
    }),
});