import { useEffect } from "react";
import { CloseIcon } from "../ui/icons.jsx";
import SearchBar from "./SearchBar.jsx";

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
        aria-label="Search products"
        className="relative bg-surface shadow-lg"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <h2 className="font-sans text-sm font-bold text-ink">
            Search products
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex size-8 items-center justify-center rounded-full bg-danger-soft text-danger"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
        <div className="p-3">
          <SearchBar compact autoFocus onSearch={onClose} />
        </div>
      </div>
    </div>
  );
};

export default MobileSearch;