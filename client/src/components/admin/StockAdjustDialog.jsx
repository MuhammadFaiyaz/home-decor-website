import { useState } from "react";
import { useAdjustStock } from "../../hooks/useInventory.js";
import { ADJUST_REASONS, MAX_STOCK } from "../../utils/inventory.js";
import ConfirmDialog from "../ui/ConfirmDialog.jsx";

const fieldClass =
  "mt-1 h-12 w-full rounded-lg border border-admin-line bg-surface px-4 text-base text-admin-text focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
const label = "mt-3 block font-medium text-admin-ink";

// Render it with key={product?._id}, so the form starts fresh for every product
const StockAdjustDialog = ({ product, onClose }) => {
  const adjust = useAdjustStock();
  const [reason, setReason] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const current = product?.stock ?? 0;
  const option = ADJUST_REASONS.find((r) => r.value === reason);
  const isCorrection = reason === "correction";

  const number = /^\d+$/.test(amount) ? Number(amount) : null;
  let change = null
  if (option && number !== null) {
    change = isCorrection ? number - current : option.sign * number;
  }

  const after = change === null ? null : current + change;

  const submit = () => {
    if (!option) return setError("Choose a reason.");
    if (number === null) return setError("Enter a whole number.");
    if (!isCorrection && number < 1) return setError("Enter at least 1.");
    if (change === 0) return setError("This is the same as the current stock.");
    if (after < 0)
      return setError(`Only ${current} in stock: you cannot remove ${number}.`);
    if (after > MAX_STOCK)
      return setError(`Stock cannot go above ${MAX_STOCK}.`);
    if (isCorrection && note.trim().length < 3) {
      return setError("Explain the correction in a short note.");
    }

    setError("");
    adjust.mutate(
      {
        id: product._id,
        payload: { change, reason, note: note.trim() || undefined },
      },
      { onSuccess: onClose, onError: onClose },
    );
  };

  return (
    <ConfirmDialog
      open={Boolean(product)}
      title="Change stock"
      confirmLabel="Save change"
      loading={adjust.isPending}
      onConfirm={submit}
      onCancel={onClose}
    >
       <p>
        <strong className="text-admin-ink">{product?.name}</strong> has{" "}
        <strong className="text-admin-ink">{current}</strong> in stock.
      </p>

      <label htmlFor="adjust-reason" className={label}>
        Reason
      </label>

      <select
        id="adjust-reason"
        value={reason}
        onChange={(e) => {
          setReason(e.target.value);
          setError("");
        }}
        className={fieldClass}
      >
        <option value="">Choose a reason</option>
        {ADJUST_REASONS.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>

      {option && (
        <>
          <label htmlFor="adjust-amount" className={label}>
            {isCorrection
              ? "Counted stock (what is really on the shelf)"
              : option.sign > 0
                ? "How many to add"
                : "How many to remove"}
          </label>
          <input
            id="adjust-amount"
            inputMode="numeric"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value.trim());
              setError("");
            }}
            className={fieldClass}
          />

          <label htmlFor="adjust-note" className={label}>
            Note {isCorrection ? "(required)" : "(optional)"}
          </label>
          <input
            id="adjust-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
            className={fieldClass}
          />

          {after !== null && change !== 0 && after >= 0 && (
            <p className="mt-3 rounded-lg bg-admin-bg px-3 py-2 text-admin-ink">
              Stock will go from <strong>{current}</strong> to{" "}
              <strong>{after}</strong> ({change > 0 ? "+" : ""}
              {change})
            </p>
          )}
        </>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
    </ConfirmDialog>
  )
};

export default StockAdjustDialog;