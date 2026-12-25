import { useEffect, useRef } from "react";
import Button from "./Button.jsx";

const ConfirmDialog = ({
  open,
  title,
  children,
  confirmLabel = "Confirm",
  danger = false,
  loading = false,
  confirmDisabled = false,
  onConfirm,
  onCancel,
}) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onCancel} // fires on Esc as well
      aria-labelledby="confirm-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-surface p-6 text-admin-text shadow-xl backdrop:bg-black/50"
    >
      <h2
        id="confirm-title"
        className="font-serif text-xl font-semibold text-admin-ink"
      >
        {title}
      </h2>
      <div className="mt-2 text-sm text-admin-soft">{children}</div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant={danger ? "danger" : "primary"}
          onClick={onConfirm}
          loading={loading}
          disabled={confirmDisabled}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;