import { cn } from "../../utils/cn.js";
import { useToggleProductFlag } from "../../hooks/useProducts.js";

const ProductFlagsCell = ({ product }) => {
  const toggleMutation = useToggleProductFlag();

  const toggle = (field) => {
    toggleMutation.mutate({
      id: product._id,
      payload: { [field]: !product[field] },
    });
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={toggleMutation.isPending}
        onClick={() => toggle("isFeatured")}
        className={cn(
          "rounded-full px-2.5 py-1 text-xs font-semibold transition disabled:opacity-60",
          product.isFeatured
            ? "bg-brand-soft text-brand"
            : "bg-admin-bg text-admin-soft hover:text-admin-ink",
        )}
      >
        Featured
      </button>
      <button
        type="button"
        disabled={toggleMutation.isPending}
        onClick={() => toggle("isBestSeller")}
        className={cn(
          "rounded-full px-2.5 py-1 text-xs font-semibold transition disabled:opacity-60",
          product.isBestSeller
            ? "bg-accent-soft text-warning"
            : "bg-admin-bg text-admin-soft hover:text-admin-ink",
        )}
      >
        Best Seller
      </button>
    </div>
  );
};

export default ProductFlagsCell;
