import { Link } from "react-router";
import { resized } from "../../utils/imageUrl.js";
import { formatPrice } from "../../utils/money.js";
import { formatDate } from "../../utils/order.js";
import OrderStatusBadge from "./OrderStatusBadge.jsx";

const MAX_THUMBS = 4;

const OrderCard = ({ order }) => {
  const shown = order.items.slice(0, MAX_THUMBS);
  const extra = order.items.length - shown.length;
  const count = order.items.reduce((n, item) => n + item.qty, 0);

  return (
    <li>
      <Link
        to={`/profile/orders/${order.orderNumber}`}
        className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 transition hover:shadow-md md:p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-price font-semibold text-ink">
              {order.orderNumber}
            </p>
            <p className="text-sm text-ink-soft">
              {formatDate(order.createdAt)}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="flex items-center gap-2">
          {shown.map((item) =>
            item.image ? (
              <img
                key={item.product}
                src={resized(item.image, 120)}
                alt=""
                width="48"
                height="48"
                loading="lazy"
                className="size-12 rounded bg-muted object-cover"
              />
            ) : (
              <div
                key={item.product}
                aria-hidden="true"
                className="size-12 rounded bg-muted"
              />
            ),
          )}
          {extra > 0 && (
            <span className="text-sm font-medium text-ink-soft">+{extra}</span>
          )}
        </div>

        <p className="flex items-center justify-between gap-3 border-t border-line pt-3 text-sm">
          <span className="text-ink-soft">
            {count} {count === 1 ? "item" : "items"}
          </span>
          <span className="font-price text-base font-bold text-ink">
            {formatPrice(order.total)}
          </span>
        </p>
        
      </Link>
    </li>
  );
};

export default OrderCard;
