import { z } from "zod";
import { objectId } from "./category.validator.js";

// The client sends only ids and quantities. Unknown keys (like a "price") are dropped.
export const cartItemsSchema = z
  .array(
    z.object({
      productId: objectId,
      qty: z.number({ error: "Quantity is required" }).int().min(1).max(100),
    }),
  )
  .min(1, "Cart is empty")
  .max(50, "Too many different products");

export const quoteCartValidator = z.object({
  body: z.object({ items: cartItemsSchema }),
});
