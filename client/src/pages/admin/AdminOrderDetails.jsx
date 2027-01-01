import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  Ban,
  Check,
  Phone,
  Printer,
  Trash2,
  Undo2,
} from "lucide-react";
import OrderStatusBadge from "../../components/orders/OrderStatusBadge.jsx";
import OrderTimeline from "../../components/orders/OrderTimeline.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Button from "../../components/ui/Button.jsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import Select from "../../components/ui/Select.jsx";
import Textarea from "../../components/ui/Textarea.jsx";
import { useAdminOrder, useOrderActions } from "../../hooks/useAdminOrders.js";
import { resized } from "../../utils/imageUrl.js";
import { formatPrice } from "../../utils/money.js";
import {
  CANCEL_REASONS,
  formatDate,
  STATUS,
  STATUS_FLOW,
} from "../../utils/order.js";

const card =
  "rounded-xl border border-admin-line bg-surface p-4 shadow-xs md:p-5";
const h2 = "mb-3 font-sans text-base font-bold text-admin-ink";
const row = "flex items-center justify-between gap-3 text-admin-text";
const fieldClass =
  "h-10 w-full rounded-[10px] border border-admin-line bg-[#f8fafd] px-3 text-sm text-admin-ink transition-colors hover:border-brand/40 focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20";
const labelClass =
  "mb-1.5 mt-3 block text-xs font-semibold uppercase tracking-wider text-admin-soft";
const linkButton =
  "inline-flex h-10 items-center gap-1.5 rounded-md border border-admin-line px-3 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft";

const AdminOrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: order, isPending, isError, error, refetch } = useAdminOrder(id);
  const { setStatus, cancel, addNote, remove } = useOrderActions(id);

  const [dialog, setDialog] = useState(null); // "cancel" | "remove" | null
  const [reason, setReason] = useState("");
  const [cancelNote, setCancelNote] = useState("");
  const [typed, setTyped] = useState("");
  const [removeError, setRemoveError] = useState("");
  const [noteText, setNoteText] = useState("");

  const back = (
    <Link
      to="/admin/orders"
      className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      All orders
    </Link>
  );

  if (isPending) {
    return (
      <div aria-busy="true">
        <div className="h-64 animate-pulse rounded-xl bg-admin-line/60 motion-reduce:animate-none" />
      </div>
    );
  }

  if (isError) {
    const notFound = error.response?.status === 404;
    return (
      <div className="flex flex-col gap-4">
        {back}
        {notFound ? (
          <div className="rounded-xl border border-dashed border-admin-line bg-surface p-10 text-center">
            <p className="font-medium text-admin-ink">Order not found</p>
            <p className="mt-1 text-sm text-admin-soft">
              It may have been removed.
            </p>
          </div>
        ) : (
          <Alert variant="error" title="Could not load this order">
            <Button variant="ghost" onClick={() => refetch()}>
              Try again
            </Button>
          </Alert>
        )}
      </div>
    );
  }

  const index = STATUS_FLOW.indexOf(order.status);
  const next = index >= 0 ? STATUS_FLOW[index + 1] : undefined;
  const prev = index > 0 ? STATUS_FLOW[index - 1] : undefined;
  const canCancel = ["pending", "confirmed"].includes(order.status);
  const canRemove = order.status !== "delivered";
  const busy = setStatus.isPending || cancel.isPending || remove.isPending;

  const closeDialog = () => {
    setDialog(null);
    setReason("");
    setCancelNote("");
    setTyped("");
    setRemoveError("");
  };

  const confirmCancel = () => {
    if (!reason) return;
    cancel.mutate(
      { reason, note: cancelNote.trim() || undefined },
      { onSuccess: closeDialog },
    );
  };

  const confirmRemove = () => {
    if (typed.trim().toUpperCase() !== order.orderNumber) {
      setRemoveError("The order number does not match.");
      return;
    }
    remove.mutate(order.orderNumber, {
      onSuccess: () => navigate("/admin/orders", { replace: true }),
    });
  };

  const submitNote = (e) => {
    e.preventDefault();
    const text = noteText.trim();
    if (!text) return;
    addNote.mutate(text, { onSuccess: () => setNoteText("") });
  };

  const notes = [...(order.adminNotes ?? [])].reverse();
  const collect = order.status === "delivered" ? null : order.total;

  return(
    <div className="flex flex-col gap-4">
      <title>{`Order ${order.orderNumber} | Admin`}</title>
      {back}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate font-serif text-2xl font-semibold text-admin-ink">
            {order.orderNumber}
          </h1>
          <p className="text-sm text-admin-soft">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {order.status === "pending" && (
        <Alert variant="info" title="Call the customer to confirm this order">
          <a
            href={`tel:${order.customer.phone}`}
            className="font-semibold underline"
          >
            {order.customer.phone}
          </a>
        </Alert>
      )}
      {order.status === "cancelled" && (
        <Alert variant="error" title="This order was cancelled">
          Stock has been returned.
        </Alert>
      )}

      {/* Actions */}
      <section className={card} aria-label="Order actions">
        <div className="flex flex-wrap gap-2">
          {next && (
            <Button
              shape="square"
              size="xs"
              loading={setStatus.isPending && setStatus.variables === next}
              disabled={busy}
              onClick={() => setStatus.mutate(next)}
            >
              <Check className="size-4" aria-hidden="true" />
              Mark as {STATUS[next].label.toLowerCase()}
            </Button>
          )}

          {prev && (
            <Button
              variant="secondary"
              shape="square"
              size="xs"
              loading={setStatus.isPending && setStatus.variables === prev}
              disabled={busy}
              onClick={() => setStatus.mutate(prev)}
            >
              <Undo2 className="size-4" aria-hidden="true" />
              Move back to {STATUS[prev].label.toLowerCase()}
            </Button>
          )}

          <a
            href={`tel:${order.customer.phone}`}
            className={linkButton}
          >
            <Phone className="size-4" aria-hidden="true" />
            Call customer
          </a>
          <a
            href={`/admin/orders/${order._id}/invoice`}
            target="_blank"
            rel="noopener noreferrer"
            className={linkButton}
          >
            <Printer className="size-4" aria-hidden="true" />
            Invoice and label
          </a>

          {canCancel && (
            <Button
              variant="danger"
              shape="square"
              size="xs"
              disabled={busy}
              onClick={() => setDialog("cancel")}
            >
              <Ban className="size-4" aria-hidden="true" />
              Cancel order
            </Button>
          )}
          {canRemove && (
            <Button
              variant="danger"
              shape="square"
              size="xs"
              disabled={busy}
              onClick={() => setDialog("remove")}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Remove permanently
            </Button>
          )}
        </div>

        {order.status === "delivered" && (
          <p className="mt-3 text-sm text-admin-soft">
            A delivered order is a finished sale. It cannot be cancelled or
            removed.
          </p>
        )}
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-4">
          <section className={card}>
            <h2 className={h2}>Items</h2>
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
                      className="size-14 rounded bg-admin-bg object-cover"
                    />
                  ) : (
                    <div className="size-14 rounded bg-admin-bg" aria-hidden="true" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium text-admin-ink">
                      {item.name}
                    </p>
                    <p className="text-sm text-admin-soft">
                      {formatPrice(item.price)} × {item.qty}
                    </p>
                  </div>
                  <p className="font-price text-sm font-medium text-admin-ink">
                    {formatPrice(item.price * item.qty)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-col gap-2 border-t border-admin-line pt-3">
              <p className={row}>
                <span>Subtotal</span>
                <span className="font-price">{formatPrice(order.subtotal)}</span>
              </p>
              <p className={row}>
                <span>Courier charge</span>
                <span className="font-price">{formatPrice(order.courierFee)}</span>
              </p>
              <p className={`${row} border-t border-admin-line pt-3 text-lg font-bold`}>
                <span>{collect === null ? "Paid (cash collected)" : "Cash to collect"}</span>
                <span className="font-price text-xl text-admin-ink">
                  {formatPrice(order.total)}
                </span>
              </p>
            </div>
          </section>

          <section className={card}>
            <h2 className={h2}>Customer and delivery</h2>
            <div className="text-sm text-admin-soft">
              <p className="font-medium text-admin-ink">{order.customer.name}</p>
              <p>
                <a
                  href={`tel:${order.customer.phone}`}
                  className="text-brand hover:underline"
                >
                  {order.customer.phone}
                </a>
              </p>
              {order.customer.email && <p>{order.customer.email}</p>}
              <p className="mt-2">
                {order.shippingAddress.address}, {order.shippingAddress.area},{" "}
                {order.shippingAddress.district}
              </p>
              {order.shippingAddress.note && (
                <p className="mt-2">
                  <span className="font-medium text-admin-ink">Customer note:</span>{" "}
                  {order.shippingAddress.note}
                </p>
              )}
              <p className="mt-2">
                {order.user ? "Signed-in customer" : "Guest order"} · Cash on
                Delivery
              </p>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-4">
          <section className={card}>
            <h2 className={h2}>Progress</h2>
            <OrderTimeline status={order.status} history={order.statusHistory} />
          </section>

          <section className={card}>
            <h2 className={h2}>Internal notes</h2>
            <p className="-mt-2 mb-3 text-xs text-admin-soft">
              Only admins see these. They are never shown to customers or
              printed.
            </p>
            <form onSubmit={submitNote} className="flex flex-col gap-2">
              <Textarea
                label="Add a note"
                rows={2}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="e.g. Phone not answered, will try again at 5 pm"
                maxLength={500}
              />
              <Button
                type="submit"
                size="xs"
                shape="square"
                loading={addNote.isPending}
                disabled={!noteText.trim()}
                className="self-end"
              >
                Add note
              </Button>
            </form>
            {notes.length > 0 && (
              <ul className="mt-4 flex flex-col gap-3 border-t border-admin-line pt-3">
                {notes.map((n) => (
                  <li key={n._id ?? n.at} className="text-sm">
                    <p className="whitespace-pre-line text-admin-text">{n.text}</p>
                    <p className="text-xs text-admin-soft">
                      {n.byName} · {formatDate(n.at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={dialog === "cancel"}
        title="Cancel this order?"
        confirmLabel="Cancel order"
        danger
        loading={cancel.isPending}
        onConfirm={confirmCancel}
        onCancel={closeDialog}
      >
        <p>The items go back into stock. This cannot be undone.</p>
        <label htmlFor="cancel-reason" className={labelClass}>
          Reason
        </label>
        <Select
          id="cancel-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          compact
          searchable={false}
          inline
        >
          <option value="">Choose a reason</option>
          {Object.entries(CANCEL_REASONS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <label htmlFor="cancel-note" className={labelClass}>
          Note (optional)
        </label>
        <input
          id="cancel-note"
          value={cancelNote}
          onChange={(e) => setCancelNote(e.target.value)}
          maxLength={200}
          className={fieldClass}
        />
        {!reason && (
          <p className="mt-2 text-xs text-admin-soft">
            Choose a reason to continue.
          </p>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "remove"}
        title="Remove this order permanently?"
        confirmLabel="Remove order"
        danger
        loading={remove.isPending}
        onConfirm={confirmRemove}
        onCancel={closeDialog}
      >
        <p>
          The order is deleted from the database and cannot be brought back.
          {["pending", "confirmed"].includes(order.status)
            ? " Its items will be returned to stock."
            : " Its stock was already returned when it was cancelled."}
        </p>
        <label htmlFor="remove-confirm" className="mt-3 block font-medium text-admin-ink">
          Type <span className="font-price">{order.orderNumber}</span> to confirm
        </label>
        <input
          id="remove-confirm"
          value={typed}
          onChange={(e) => {
            setTyped(e.target.value);
            setRemoveError("");
          }}
          autoComplete="off"
          className={fieldClass}
        />
        {removeError && (
          <p role="alert" className="mt-1 text-sm text-danger">
            {removeError}
          </p>
        )}
      </ConfirmDialog>
    </div>
  )
};

export default AdminOrderDetails;