import { z } from "zod";

const email = z
  .string({ error: "Email is required" })
  .trim()
  .toLowerCase()
  .email("Enter a valid email")
  .max(256);
const password = z
  .string({ error: "Password is required" })
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password is too long")
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
    "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
  );

export const registerValidator = z.object({
  body: z.object({
    name: z
      .string({ error: "Name is required" })
      .trim()
      .min(3, "Name must be at least 3 characters")
      .max(60),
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
      .min(1, "Password must be at least 8 characters"),
  }),
});

const token = z.string({error: 'Token is required'}).regex(/^[a-f0-9]{64}$/, 'Invalid token');

export const forgotPasswordValidator = z.object({
  body: z.object({ email }),
});
export const verifyEmailValidator = z.object({
  body: z.object({ token }),
});
export const resetPasswordValidator = z.object({
  body: z.object({ token, password }),
});
