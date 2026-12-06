import { Link } from "react-router";
import { resized, srcSet } from "../../utils/imageUrl.js";
import { formatPrice } from "../../utils/money.js";
import { LOW_STOCK } from "../../utils/product.js";
import QuantityStepper from "../ui/QuantityStepper.jsx";
import { Trash2 } from "lucide-react";

const CartLine = ({ item, onQty, onRemove }) => {
  const atMax = item.qty >= item.stock;

  return (
    <li className="flex gap-3 border-t border-line p-3 first:border-t-0 md:gap-4 md:p-4">
      {/* The name below is the real link, so this one is skipped by keyboard and screen readers */}
      <Link
        to={`/product/${item.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="shrink-0"
      >
        {item.image ? (
          <img
            src={resized(item.image, 160)}
            srcSet={srcSet(item.image, [160, 320])}
            sizes="(min-width: 768px) 96px, 80px"
            alt=""
            width="96"
            height="96"
            loading="lazy"
            decoding="async"
            className="size-20 rounded-lg bg-muted object-cover md:size-24"
          />
        ) : (
          <div className="grid size-20 place-items-center rounded-lg bg-muted text-[10px] text-ink-soft md:size-24">
            No image
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Link
          to={`/product/${item.slug}`}
          className="line-clamp-2 font-semibold leading-snug text-ink hover:text-brand"
        >
          {item.name}
        </Link>

        {atMax ? (
          <p className="text-xs font-medium text-warning">Maximum available</p>
        ) : item.stock <= LOW_STOCK ? (
          <p className="text-xs font-medium text-warning">
            Only {item.stock} left
          </p>
        ) : null}

        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <QuantityStepper
            value={item.qty}
            onChange={(qty) => onQty(item.productId, qty)}
            max={item.stock}
            label={`Quantity of ${item.name}`}
          />
          <p className="text-right font-price">
            <span className="sr-only">Line total: </span>
            <span className="text-lg font-bold text-ink">
              {formatPrice(item.price * item.qty)}
            </span>
            {item.qty > 1 && (
              <span className="block text-xs text-ink-soft">
                {formatPrice(item.price)} each
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemove(item)}
          aria-label={`Remove ${item.name} from cart`}
          title="Remove item"
          className="-ml-2 inline-flex size-11 items-center justify-center self-start rounded-lg text-ink-soft transition hover:bg-danger-soft hover:text-danger"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </li>
  );
};
export default CartLine;
