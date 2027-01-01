import { useEffect, useRef } from "react";
import { cn } from "../../utils/cn.js";
import { CloseIcon } from "./icons.jsx";
import Brand from "./Brand.jsx";

const Drawer = ({ id, open, onClose, title, dark = false, children }) => {
  const panelRef = useRef();

  useEffect(() => {
    if (!open) return;

    // Short wait so the panel is visible before it takes focus
    const timer = setTimeout(() => {
      panelRef.current?.querySelector("button")?.focus({ preventScroll: true });
    }, 50);
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    // Stop the page behind the drawer from scrolling
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  return (
    <>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ease-out motion-reduce:transition-none",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        id={id}
        ref={panelRef}
        aria-label={title}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex max-w-[85vw] flex-col overflow-y-auto overscroll-contain",
          dark ? "w-60 bg-brand-navy text-[#cdd8f0]" : "w-80 bg-surface",
          "transition-[translate,visibility] motion-reduce:transition-none",
          open
            ? "visible translate-x-0 shadow-2xl duration-300 ease-out"
            : "invisible -translate-x-full duration-200 ease-in",
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center justify-between px-4",
            !dark && "border-b border-line",
          )}
        >
          {dark ? (
            <Brand className="h-6 brightness-0 invert" />
          ) : (
            <span className="font-serif text-lg font-semibold text-ink">
              {title}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title.toLowerCase()}`}
            className={cn(
              "-mr-2 flex size-8 items-center justify-center rounded-sm",
              dark
                ? "text-[#cdd8f0] hover:bg-white/10"
                : "text-ink-soft hover:bg-muted hover:text-ink",
            )}
          >
            <CloseIcon />
          </button>
        </div>
        <div
          className={cn(
            "flex flex-1 flex-col",
            dark ? "gap-4 px-3.5 pb-5" : "gap-6 p-4",
          )}
        >
          {children}
        </div>
      </aside>
    </>
  );
};

export default Drawer;
