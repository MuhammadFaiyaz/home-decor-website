// One order per customer in this many hours (matched by phone number or account).
// Set to 0 to switch the rule off, for example while testing.
export const ORDER_COOLDOWN_HOURS = 12;

// The normal path of an order. Status moves one step forward or one step back.
export const STATUS_FLOW = ["pending", "confirmed", "delivered"];

// While an order is in these statuses its items are taken out of stock
export const CANCELLABLE = ["pending", "confirmed"];

// A delivered order is a finished sale: it cannot be removed
export const REMOVABLE = ["pending", "confirmed", "cancelled"];

export const CANCEL_REASONS = {
  customer_declined: "Customer refused the delivery",
  no_answer: "Customer did not answer the phone",
  delivery_failed: "Delivery failed or parcel returned",
  out_of_stock: "Out of stock",
  other: "Other",
};