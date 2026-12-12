import { Link } from "react-router";
import { formatPrice } from "../../utils/money.js";
import { buttonStyles } from "../ui/Button.jsx";
import { useCart } from "../../hooks/useCart.js";

const row = "flex items-center justify-between gap-3 text-ink";

const OrderSummary = ({ count, subtotal, checking }) => {
  const { total } = useCart();
  return (
    <aside
      aria-label="Order summary"
      aria-busy={checking}
      className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 md:p-5 lg:sticky lg:top-4"
    >
      <h2 className="font-sans text-lg font-bold text-ink">Order summary</h2>

      <p className={`${row} text-lg font-bold`}>
        <span>
          Subtotal{" "}
          <span className="text-sm font-normal text-ink-soft">
            ({count} {count === 1 ? "item" : "items"})
          </span>
        </span>
        <span className="font-price text-xl">{formatPrice(subtotal)}</span>
      </p>

      <p className="rounded-xl bg-brand-soft p-3 text-sm text-brand-navy">
        Courier charge is added at checkout, based on your district. You pay
        cash on delivery.
      </p>

      {/* On laptops the button is here. On phones it sits in the bar at the bottom. */}
      <Link
        to="/checkout"
        className={buttonStyles({
          className: "hidden lg:inline-flex rounded-none",
          fullWidth: true,
        })}
      >
        Checkout {formatPrice(total)}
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
