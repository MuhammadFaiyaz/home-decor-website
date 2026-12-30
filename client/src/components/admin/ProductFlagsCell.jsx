import { Star } from "lucide-react";
import { cn } from "../../utils/cn.js";
import { useToggleProductFlag } from "../../hooks/useProducts.js";

const ProductFlagsCell = ({ product }) => {
  const toggle = useToggleProductFlag();

  return (
    <button
      type="button"
      disabled={toggle.isPending}
      onClick={() =>
        toggle.mutate({
          id: product._id,
          payload: { isFeatured: !product.isFeatured },
        })
      }
      aria-pressed={Boolean(product.isFeatured)}
      aria-label={`Featured: ${product.name}`}
      title={product.isFeatured ? "Remove from featured" : "Add to featured"}
      className={cn(
        "grid size-9 cursor-pointer place-items-center rounded-lg transition hover:bg-admin-bg disabled:opacity-60",
        product.isFeatured ? "text-warning" : "text-admin-soft",
      )}
    >
      <Star className={cn("size-[18px]", product.isFeatured && "fill-current")} />
    </button>
  );
};

export default ProductFlagsCell;