
import { Link } from "react-router";
import { Trash2 } from "lucide-react";
import { resized, srcSet } from "../../utils/imageUrl.js";
import { formatPrice } from "../../utils/money.js";
import { LOW_STOCK } from "../../utils/product.js";
import QuantityStepper from "../ui/QuantityStepper.jsx";

const CartLine = ({ item, onQty, onRemove }) => {
  const atMax = item.qty >= item.stock;

  return (
    <li className="flex gap-4 border-t border-line p-3 first:border-t-0 sm:gap-4 sm:p-4">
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
            sizes="(min-width: 768px) 96px, 64px"
            alt=""
            width="96"
            height="96"
            loading="lazy"
            decoding="async"
            className="size-16 bg-muted object-cover sm:size-20 md:size-24"
          />
        ) : (
          <div className="grid size-16 place-items-center rounded-lg bg-muted text-[10px] text-ink-soft sm:size-20 md:size-24">
            No image
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2">
        {/* Product name and line total */}
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/product/${item.slug}`}
            className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold leading-snug text-ink hover:text-brand sm:text-base"
          >
            {item.name}
          </Link>

          <p className="shrink-0 text-right font-price text-sm font-bold text-ink sm:text-lg">
            <span className="sr-only">Line total: </span>
            {formatPrice(item.price * item.qty)}
          </p>
        </div>

        {/* Unit price and stock information */}
        <div>
          <p className="font-price text-xs font-semibold text-ink sm:text-base">
            {formatPrice(item.price)}
          </p>

          {atMax ? (
            <p className="mt-1 text-xs font-medium text-warning">
              Maximum available
            </p>
          ) : item.stock <= LOW_STOCK ? (
            <p className="mt-1 text-xs font-medium text-warning">
              Only {item.stock} left
            </p>
          ) : null}
        </div>

        {/* Quantity and remove */}
        <div className="flex items-center gap-2 sm:gap-3">
          <QuantityStepper
            value={item.qty}
            onChange={(qty) => onQty(item.productId, qty)}
            max={item.stock}
            label={`Quantity of ${item.name}`}
            square
          />

          <button
            type="button"
            onClick={() => onRemove(item)}
            aria-label={`Remove ${item.name} from cart`}
            title="Remove item"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-ink-soft transition hover:bg-danger-soft hover:text-danger sm:size-11"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </li>
  );
};

export default CartLine;
