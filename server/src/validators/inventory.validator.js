import { z } from "zod";
import { MANUAL_REASONS, MAX_STOCK } from "../config/inventory.js";
import { STOCK_REASONS } from "../models/stockMovement.model.js";
import { objectId } from "./category.validator.js";

const paging = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
};

export const listInventoryValidator = z.object({
  query: z.object({
    ...paging,
    filter: z.enum(["attention", "out", "all", "inactive"]).default("all"),
    q: z.string().trim().max(60).optional(),
  }),
});

export const stockHistoryValidator = z.object({
  query: z.object({
    ...paging,
    product: objectId.optional(),
    reason: z.enum(STOCK_REASONS).optional(),
  }),
});

// change: +10 adds stock, -2 removes stock. The reason must match the direction.
export const adjustStockValidator = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object({
      change: z
        .number({ error: "Enter the change in stock" })
        .int("Must be a whole number")
        .refine((v) => v !== 0, "Change cannot be zero")
        .refine((v) => Math.abs(v) <= MAX_STOCK, "That number is too large"),
      reason: z.enum(MANUAL_REASONS, { error: "Choose a reason" }),
      note: z.string().trim().max(200).optional(),
    })
    .refine(
      (b) => !(["restock", "returned"].includes(b.reason) && b.change < 0),
      { message: "This reason adds stock: use a positive number", path: ["change"] },
    )
    .refine((b) => !(b.reason === "damaged" && b.change > 0), {
      message: "Damaged goods reduce stock: use a negative number",
      path: ["change"],
    })
    .refine((b) => b.reason !== "correction" || (b.note && b.note.length >= 3), {
      message: "Explain the correction in a short note",
      path: ["note"],
    }),
});