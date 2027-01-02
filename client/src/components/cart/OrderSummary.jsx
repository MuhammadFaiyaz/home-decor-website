import { Link } from "react-router";
import { formatPrice } from "../../utils/money.js";
import { buttonStyles } from "../ui/Button.jsx";

const row = "flex items-center justify-between gap-3 text-ink/65";

const OrderSummary = ({ count, subtotal, checking }) => (
  <aside
    aria-label="Order summary"
    aria-busy={checking}
    className="flex flex-col gap-3 rounded-md border border-line border-l-4 border-l-brand bg-surface p-3 shadow-sm md:p-5 lg:sticky lg:top-4"
  >
    <div className="flex flex-col gap-2">
      <p className={row}>
        <span className="font-bold">
          Subtotal{" "}
          <span className="text-sm font-normal">
            ({count} {count === 1 ? "item" : "items"})
          </span>
        </span>
        <span className="font-price text-sm font-medium">
          {formatPrice(subtotal)}
        </span>
      </p>

      <p className={row}>
        <span className="font-bold">Courier charge</span>
        <span className="text-sm">At checkout</span>
      </p>

      <p className="flex items-center justify-between gap-3 border-t border-line pt-3 font-bold text-ink">
        <span>Total</span>
        <span className="font-price text-lg text-brand">
          {formatPrice(subtotal)}
        </span>
      </p>
    </div>

    <p className="rounded-md border border-brand/20 bg-brand-tint p-3 text-sm text-brand-navy">
      Courier charge is added based on your district. You pay cash on delivery.
    </p>

    <Link
      to="/checkout"
      className={buttonStyles({ shape: "square", fullWidth: true })}
    >
      Proceed to checkout
    </Link>
    <Link
      to="/shop"
      className="text-center text-sm font-semibold text-brand hover:underline"
    >
      Continue shopping
    </Link>
  </aside>
);

export default OrderSummary;
