import { Link } from "react-router";
import { FREE_DELIVERY_OVER } from "../../config/site.js";
import { formatPrice } from "../../utils/money.js";
import { buttonStyles } from "../ui/Button.jsx";

const row = "flex items-center justify-between gap-3 text-ink";

const OrderSummary = ({ count, subtotal, checking }) => {
  const freeDelivery = subtotal >= FREE_DELIVERY_OVER;

  return (
    <aside
      aria-label="Order summary"
      aria-busy={checking}
      className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 md:p-5 lg:sticky lg:top-4"
    >
      <h2 className="font-sans text-lg font-bold text-ink">Order summary</h2>

      <p className={row}>
        <span>
          Subtotal{" "}
          <span className="text-sm text-ink-soft">
            ({count} {count === 1 ? "item" : "items"})
          </span>
        </span>
        <span className="font-price font-medium">{formatPrice(subtotal)}</span>
      </p>

      <p className={row}>
        <span>Delivery</span>
        {freeDelivery ? (
          <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-sm font-medium text-success">
            Free
          </span>
        ) : (
          <span className="text-sm text-ink-soft">Calculated at checkout</span>
        )}
      </p>

      {!freeDelivery && (
        <p className="rounded-xl bg-brand-soft p-3 text-sm text-brand-navy">
          Add{" "}
          <span className="font-price font-semibold">
            {formatPrice(FREE_DELIVERY_OVER - subtotal)}
          </span>{" "}
          more for free delivery
        </p>
      )}

      <p className={`${row} border-t border-line pt-3 text-lg font-bold`}>
        <span>Total</span>
        <span className="font-price text-xl">{formatPrice(subtotal)}</span>
      </p>

      {/* On laptops the button is here. On phones it sits in the bar at the bottom. */}
      <Link
        to="/checkout"
        className={buttonStyles({
          className: "hidden lg:inline-flex rounded-none",
          fullWidth: true,
        })}
      >
        Checkout
      </Link>
      <Link
        to="/shop"
        className={buttonStyles({
          variant: "secondary",
          className: "hidden lg:inline-flex rounded-none",
          fullWidth: true,
        })}
      >
        Continue shopping
      </Link>
    </aside>
  );
};

export default OrderSummary;