import { useEffect } from "react";

const MobileSearch = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close search"
        onClick={onClose}
        className="absolute inset-0 bg-black/50"
      />
      <div
        role="dialog"
        aria-label="Search"
        className="relative flex items-center gap-1 bg-surface p-3 shadow-lg"
      >
        <SearchBar autoFocus onSearch={onClose} className="flex-1" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl text-ink-soft hover:bg-muted"
        >
          <CloseIcon />
        </button>
      </div>
    </div>
  );
};
export default MobileSearch;
