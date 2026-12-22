import { useState } from "react";
import { useParams } from "react-router";
import { SITE } from "../../config/site.js";
import { useAdminOrder } from "../../hooks/useAdminOrders.js";
import { cn } from "../../utils/cn.js";
import { formatPrice } from "../../utils/money.js";
import { formatDate } from "../../utils/order.js";


const OrderInvoice = () => {
  const { id } = useParams();
  const { data: order, isPending, isError } = useAdminOrder(id);
  const [view, setView] = useState("invoice"); // "invoice" | "label"

  if (isPending) return <p className="p-6 text-ink-soft">Loading…</p>;
  if (isError)
    return <p className="p-6 text-danger">Could not load this order.</p>;

  const paid = order.status === "delivered";
  const address = `${order.shippingAddress.address}, ${order.shippingAddress.area}, ${order.shippingAddress.district}`;

  return (
    <div className="min-h-screen bg-muted print:bg-white">
      <title>{`${view === "invoice" ? "Invoice" : "Label"} ${order.orderNumber}`}</title>
      <meta name="robots" content="noindex" />

      {/* Toolbar: hidden when printing */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 print:hidden">
        <div className="flex gap-2" role="group" aria-label="Document type">
          {[
            ["invoice", "Invoice"],
            ["label", "Parcel label"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => setView(value)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold",
                view === value
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-surface text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="cursor-pointer rounded-full bg-accent px-5 py-2 text-sm font-bold text-ink hover:bg-accent-dark"
        >
          Print
        </button>
      </div>

      <div className="p-4 print:p-0">
        {view === "invoice" ? (
          <article className="mx-auto max-w-3xl bg-white p-8 text-black shadow print:max-w-none print:p-0 print:shadow-none">
            <header className="flex items-start justify-between gap-4 border-b-2 border-black pb-4">
              <div>
                <p className="font-serif text-3xl font-bold text-brand">{SITE.name}</p>
                <p className="text-sm">{SITE.tagline}</p>
                <p className="text-sm">Phone: {SITE.phone}</p>
              </div>
              <div className="text-right text-sm">
                <p className="text-xl font-bold">INVOICE</p>
                <p className="font-semibold">{order.orderNumber}</p>
                <p>{formatDate(order.createdAt)}</p>
              </div>
            </header>

            <section className="mt-5 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide">
                Deliver to
              </p>
              <p className="text-base font-semibold">{order.customer.name}</p>
              <p>{order.customer.phone}</p>
              <p>{address}</p>
            </section>

            <table className="mt-6 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black">
                  <th className="py-2">Item</th>
                  <th className="py-2 text-right">Price</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.product} className="border-b border-gray-300">
                    <td className="py-2 pr-2">{item.name}</td>
                    <td className="py-2 text-right">
                      {formatPrice(item.price)}
                    </td>
                    <td className="py-2 text-right">{item.qty}</td>
                    <td className="py-2 text-right">
                      {formatPrice(item.price * item.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="ml-auto mt-4 w-64 text-sm">
              <p className="flex justify-between py-1">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </p>
              <p className="flex justify-between py-1">
                <span>Courier charge</span>
                <span>{formatPrice(order.courierFee)}</span>
              </p>
              <p className="flex justify-between border-t-2 border-black py-2 text-lg font-bold">
                <span>{paid ? "Total (paid)" : "Cash to collect"}</span>
                <span>{formatPrice(order.total)}</span>
              </p>
            </div>

            <footer className="mt-10 border-t border-gray-300 pt-3 text-center text-xs">
              Payment: Cash on Delivery · Thank you for shopping with{" "}
              {SITE.name}. We hope our pieces bring beauty to your home. We look
              forward to serving you again.
            </footer>
          </article>
        ) : (
          <article className="mx-auto max-w-md border-2 border-black bg-white p-5 text-black print:max-w-none">
            <p className="flex items-center justify-between text-sm">
              <span className="font-bold text-brand">{SITE.name}</span>
              <span className="font-semibold">{order.orderNumber}</span>
            </p>

            <div className="my-4 border-y-2 border-black py-4">
              <p className="text-xs font-semibold uppercase tracking-wide">
                Deliver to
              </p>
              <p className="text-2xl font-bold leading-tight">
                {order.customer.name}
              </p>
              <p className="mt-1 text-2xl font-bold">{order.customer.phone}</p>
              <p className="mt-2 text-lg leading-snug">{address}</p>
              {order.shippingAddress.note && (
                <p className="mt-2 text-sm">
                  Delivery instructions: {order.shippingAddress.note}
                </p>
              )}
            </div>

            <p className="text-center text-sm font-semibold uppercase tracking-wide">
              {paid ? "Payment received" : "Cash to collect"}
            </p>
            {!paid && (
              <p className="text-center text-4xl font-extrabold text-brand">
                {formatPrice(order.total)}
              </p>
            )}
            <p className="mt-3 text-center text-sm">
              {order.items.reduce((n, i) => n + i.qty, 0)} item(s) · Sender:{" "}
              {SITE.phone}
            </p>
          </article>
        )}
      </div>
    </div>
  );
};

export default OrderInvoice;
