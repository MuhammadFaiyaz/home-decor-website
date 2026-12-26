// Labels and colors for each order status, plus date formatting (Bangladesh time)
export const STATUS = {
  pending: {
    label: "Pending",
    badge: "border-warning/30 bg-accent-soft text-warning",
  },
  confirmed: {
    label: "Confirmed",
    badge: "border-info/30 bg-info-soft text-info",
  },

  delivered: {
    label: "Delivered",
    badge: "border-success/30 bg-success-soft text-success",
  },
  cancelled: {
    label: "Cancelled",
    badge: "border-danger/30 bg-danger-soft text-danger",
  },
};

// The normal path of an order. "cancelled" is outside this path.
export const STATUS_FLOW = ["pending", "confirmed", "delivered"];

export const STATUS_TABS = [
  { value: "", label: "All" },
  ...Object.entries(STATUS).map(([value, { label }]) => ({ value, label })),
];

export const formatDate = (iso) =>
  new Date(iso).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

// Same keys as the server (server/src/config/orderRules.js)
export const CANCEL_REASONS = {
  customer_declined: "Customer did not want it",
  no_answer: "Customer did not answer the phone",
  delivery_failed: "Delivery failed or parcel returned",
  out_of_stock: "Out of stock",
  other: "Other",
};

export const formatDay = (ymd) =>
  new Date(`${ymd}T00:00:00+06:00`).toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
  }); // "2026-12-13" -> "13 Dec" (a calendar day in Bangladesh)
