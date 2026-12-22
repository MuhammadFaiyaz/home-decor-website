// An active product with this many units or fewer needs attention
export const LOW_STOCK_AT = 5;

// Same ceiling as the product validator
export const MAX_STOCK = 100_000;

// Reasons an admin can pick. "order_*" and "initial" are written by the system only.
export const MANUAL_REASONS = ["restock", "damaged", "returned", "correction"];