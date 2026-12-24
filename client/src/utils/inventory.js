// Labels for every reason the server can write (see server StockMovement model)
export const REASON_LABEL = {
  initial: "Opening balance",
  order_placed: "Order placed",
  order_cancelled: "Order cancelled",
  order_removed: "Order removed",
  restock: "Restock",
  damaged: "Damaged or lost",
  returned: "Returned",
  correction: "Correction",
};

// What an admin can pick. "sign" decides the direction, so a wrong sign is impossible.
export const ADJUST_REASONS = [
  { value: "restock", label: "New stock arrived", sign: 1 },
  { value: "returned", label: "Returned by a customer", sign: 1 },
  { value: "damaged", label: "Damaged or lost", sign: -1 },
  { value: "correction", label: "Recount: set the exact number", sign: 0 },
];

export const MAX_STOCK = 100_000;