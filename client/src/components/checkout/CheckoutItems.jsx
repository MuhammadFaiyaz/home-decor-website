import { X } from "lucide-react";
import { resized } from "../../utils/imageUrl.js";
import { formatPrice } from "../../utils/money.js";
import QuantityStepper from "../ui/QuantityStepper.jsx";

const CheckoutItems = ({ items, onQty, onRemove, className = "" }) => (
  <section
    aria-label="Your items"
    className={`rounded-xl border border-line bg-surface p-3 ${className} shadow-sm md:p-5`}
  >
    <h2 className="border-l-4 border-brand pl-3 font-sans text-md font-bold text-ink">
      Your items
    </h2>

    <ul className="mt-2 divide-y divide-line">
      {items.map((item) => (
        <li key={item.productId} className="flex items-center gap-3 py-3">
          {item.image ? (
            <img
              src={resized(item.image, 120)}
              alt=""
              width="56"
              height="56"
              className="size-14 shrink-0 rounded border border-line object-cover"
            />
          ) : (
            <div className="size-14 shrink-0 rounded bg-muted" aria-hidden="true" />
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{item.name}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="text-sm text-ink-soft">Qty:</span>
              <QuantityStepper
                value={item.qty}
                max={item.stock}
                onChange={(qty) => onQty(item.productId, qty)}
                label={`Quantity of ${item.name}`}
                square
              />
              <span className="font-price text-sm font-bold text-ink">
                {formatPrice(item.price * item.qty)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.productId)}
            aria-label={`Remove ${item.name}`}
            className="grid size-5 shrink-0 cursor-pointer place-items-center rounded bg-danger/90 text-white hover:opacity-90"
          >
            <X size={12} />
          </button>
        </li>
      ))}
    </ul>
  </section>
);

export default CheckoutItems;