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
  shipped: {
    label: "Shipped",
    badge: "border-brand/30 bg-brand-soft text-brand",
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
export const STATUS_FLOW = ["pending", "confirmed", "shipped", "delivered"];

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