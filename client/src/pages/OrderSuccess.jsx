import { Link, useLocation, useParams } from "react-router";
import { buttonStyles } from "../components/ui/Button.jsx";
import { SITE } from "../config/site.js";
import { formatPrice } from "../utils/money.js";
import { useAuth } from "../hooks/useAuth.js";

const row = "flex items-center justify-between gap-3 text-ink";

const OrderSuccess = () => {
  const { isAuthenticated } = useAuth();
  const { orderNumber } = useParams();
  // The order comes from the checkout page. After a refresh it is gone,
  // and only the order number (from the URL) is shown.
  const order = useLocation().state?.order;

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <title>{`Order placed | ${SITE.name}`}</title>
      <meta name="robots" content="noindex" />

      <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-6 text-center md:p-8">
        <span className="grid size-14 place-items-center rounded-full bg-success-soft text-success">
          <svg
            className="size-8"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>

        <h1 className="font-serif text-2xl font-semibold text-ink">
          Thank you, your order is placed
        </h1>
        <p className="text-ink-soft">
          Order number{" "}
          <span className="font-price font-semibold text-ink">
            {orderNumber}
          </span>
          . Please keep it for reference.
        </p>
        <p className="text-ink-soft">
          We will call you to confirm the order. You pay cash when it arrives.
        </p>
      </div>

      {order && (
        <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 md:p-5">
          <h2 className="font-sans text-lg font-bold text-ink">
            Order details
          </h2>

          <div className="text-sm text-ink-soft">
            <p className="font-medium text-ink">{order.customer.name}</p>
            <p>{order.customer.phone}</p>
            <p>
              {order.shippingAddress.address}, {order.shippingAddress.area},{" "}
              {order.shippingAddress.district}
            </p>
          </div>

          <ul className="flex flex-col gap-2 border-t border-line pt-3">
            {order.items.map((item) => (
              <li key={item.product} className={row}>
                <span className="text-sm">
                  {item.name}{" "}
                  <span className="text-ink-soft">× {item.qty}</span>
                </span>
                <span className="font-price text-sm font-medium">
                  {formatPrice(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2 border-t border-line pt-3">
            <p className={row}>
              <span>Subtotal</span>
              <span className="font-price">{formatPrice(order.subtotal)}</span>
            </p>
            <p className={row}>
              <span>Courier charge</span>
              <span className="font-price">
                {formatPrice(order.courierFee)}
              </span>
            </p>
            <p className={`${row} text-lg font-bold`}>
              <span>Pay on delivery</span>
              <span className="font-price text-xl">
                {formatPrice(order.total)}
              </span>
            </p>
          </div>
        </section>
      )}
      {isAuthenticated && (
        <Link
          to="/profile/orders"
          className={buttonStyles({
            variant: "secondary",
            fullWidth: true,
            className: "rounded-none",
          })}
        >
          View my orders
        </Link>
      )}

      {!isAuthenticated && (
        <Link
          to="/track-order"
          className={buttonStyles({
            variant: "secondary",
            fullWidth: true,
            className: "rounded-none",
          })}
        >
          Track this order
        </Link>
      )}

      <Link
        to="/shop"
        className={buttonStyles({ fullWidth: true, className: "rounded-none" })}
      >
        Continue shopping
      </Link>
    </div>
  );
};

export default OrderSuccess;
