import Alert from "../ui/Alert.jsx";
import { SITE } from "../../config/site.js";
import { resized } from "../../utils/imageUrl.js";
import { formatPrice } from "../../utils/money.js";
import { formatDate } from "../../utils/order.js";
import OrderStatusBadge from "./OrderStatusBadge.jsx";
import OrderTimeline from "./OrderTimeline.jsx";

const row = "flex items-center justify-between gap-3 text-ink";
const card = "rounded-2xl border border-line bg-surface p-4 md:p-5";

const OrderDetailsView = ({ order }) => {
  const cancelNote = order.statusHistory?.findLast?.(
    (h) => h.status === "cancelled",
  )?.note;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate font-serif text-2xl font-semibold text-brand-navy">
            {order.orderNumber}
          </h1>
          <p className="text-sm text-ink-soft">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {order.status === "pending" && (
        <Alert variant="info" title="We will call you to confirm.">
          Keep your order number and phone number to track it later. Our team
          will phone you to confirm this order. To change something, call{" "}
          {SITE.phone}.
        </Alert>
      )}
      {order.status === "cancelled" && (
        <Alert variant="error" title="This order was cancelled">
          {cancelNote || `Questions? Call ${SITE.phone}.`}
        </Alert>
      )}

      <section className={card}>
        <h2 className="mb-4 font-sans text-lg font-bold text-ink">Progress</h2>
        <OrderTimeline status={order.status} history={order.statusHistory} />
      </section>

      <section className={card}>
        <h2 className="mb-3 font-sans text-lg font-bold text-ink">Items</h2>
        <ul className="flex flex-col gap-3">
          {order.items.map((item) => (
            <li key={item.product} className="flex items-center gap-3">
              {item.image ? (
                <img
                  src={resized(item.image, 120)}
                  alt=""
                  width="56"
                  height="56"
                  loading="lazy"
                  className="size-14 rounded bg-muted object-cover"
                />
              ) : (
                <div className="size-14 rounded bg-muted" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-medium text-ink">
                  {item.name}
                </p>
                <p className="text-sm text-ink-soft">
                  {formatPrice(item.price)} × {item.qty}
                </p>
              </div>
              <p className="font-price text-sm font-medium text-ink">
                {formatPrice(item.price * item.qty)}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-col gap-2 border-t border-line pt-3">
          <p className={row}>
            <span>Subtotal</span>
            <span className="font-price">{formatPrice(order.subtotal)}</span>
          </p>
          <p className={row}>
            <span>Courier charge</span>
            <span className="font-price">{formatPrice(order.courierFee)}</span>
          </p>
          <p className={`${row} border-t border-line pt-3 text-lg font-bold`}>
            <span>Pay on delivery</span>
            <span className="font-price text-xl">
              {formatPrice(order.total)}
            </span>
          </p>
        </div>
      </section>

      <section className={card}>
        <h2 className="mb-2 font-sans text-lg font-bold text-ink">
          Delivery details
        </h2>
        <div className="text-sm text-ink-soft">
          <p className="font-medium text-ink">{order.customer.name}</p>
          <p>{order.customer.phone}</p>
          <p>
            {order.shippingAddress.address}, {order.shippingAddress.area},{" "}
            {order.shippingAddress.district}
          </p>
          {order.shippingAddress.note && (
            <p className="mt-2">Note: {order.shippingAddress.note}</p>
          )}
          {order.courier?.trackingId && (
            <p className="mt-2">
              Courier: {order.courier.name} · Tracking{" "}
              <span className="font-price text-ink">
                {order.courier.trackingId}
              </span>
            </p>
          )}
        </div>
        <p className="mt-3 text-sm text-ink-soft">Payment: Cash on Delivery</p>
      </section>
    </div>
  );
};

export default OrderDetailsView;
