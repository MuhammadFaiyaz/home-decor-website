import { cn } from "../../utils/cn.js";

import { LOW_STOCK } from "../../utils/product.js";

const base =
  "inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium";

export const StockBadge = ({ stock }) => {
  if (stock <= 0) {
    return (
      <span className={cn(base, "bg-danger-soft text-danger")}>
        Out of stock
      </span>
    );
  }
  if (stock <= LOW_STOCK) {
    return (
      <span className={cn(base, "bg-warning-soft text-warning")}>
        Only {stock} left
      </span>
    );
  }
  return (
    <span className={cn(base, "bg-success-soft text-success")}>
      {stock} in stock
    </span>
  );
};

export const StatusBadge = ({ isActive }) => (
  <span
    className={cn(
      base,
      isActive ? "bg-success-soft text-success" : "bg-admin-bg text-admin-soft",
    )}
  >
    {isActive ? "Active" : "Inactive"}
  </span>
);
