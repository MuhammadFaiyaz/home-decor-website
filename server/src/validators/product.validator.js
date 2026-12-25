import { z } from "zod";
import { imageInput, objectId } from "./category.validator.js";

const shape = {
  name: z.string({ error: "Name is required" }).trim().min(3).max(120),
  description: z
    .string({ error: "Description is required" })
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000),
  price: z
    .number({ error: "Price is required" })
    .int("Price must be a whole number (paisa)")
    .min(0)
    .max(1_000_000_000),
  compareAtPrice: z.number().int().min(0).max(1_000_000_000).nullable(),
  category: objectId,
  images: z.array(imageInput).max(8, "At most 8 images"),
  stock: z.number().int().min(0).max(100_000),
  sku: z.string().trim().min(1).max(50).nullable(),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
};

const required = ["name", "description", "price", "category"];

// Create: name, description, price, category are required, the rest optional
const createBody = z.object(
  Object.fromEntries(
    Object.entries(shape).map(([key, schema]) => [
      key,
      required.includes(key) ? schema : schema.optional(),
    ]),
  ),
);
export const createProductValidator = z.object({ body: createBody });

export const updateProductValidator = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object(shape)
    .partial()
    .refine((data) => Object.keys(data).length > 0, "Nothing to update"),
});

export const listProductsValidator = z.object({
  query: z
    .object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(12),
      category: z.string().trim().toLowerCase().max(120).optional(),
      q: z.string().trim().max(100).optional(),
      minPrice: z.coerce.number().int().min(0).optional(),
      maxPrice: z.coerce.number().int().min(0).optional(),
      inStock: z.enum(["true", "false"]).optional(),
      featured: z.literal("true").optional(),
      isActive: z.enum(["true", "false"]).optional(), // admin list only
      sale: z.literal("true").optional(),
      sort: z
        .enum(["newest", "price_asc", "price_desc", "name_asc"])
        .default("newest"),
    })
    .refine(
      (q) =>
        q.minPrice === undefined ||
        q.maxPrice === undefined ||
        q.minPrice <= q.maxPrice,
    ),
});

// The admin must type the product name again: a wrong click cannot delete anything
export const deleteProductValidator = z.object({
  params: z.object({ id: objectId }),
  query: z.object({
    confirm: z
      .string({ error: "Type the product name to confirm" })
      .trim()
      .min(1, "Type the product name to confirm")
      .max(120),
  }),
});