import { useEffect, useRef, useState } from "react";
import { CONTACT } from "../../config/site.js";
import { cn } from "../../utils/cn.js";

const Svg = ({ className = "size-[18px]", children }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const Headset = ({ className }) => (
  <Svg className={className}>
    <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
    <rect x="3" y="14" width="4" height="6" rx="1.5" />
    <rect x="17" y="14" width="4" height="6" rx="1.5" />
    <path d="M19 20c0 1.2-1.5 2-4 2h-2" />
  </Svg>
);
const PhoneIcon = () => (
  <Svg>
    <path d="M5 4h3.5l1.8 4.5-2.2 1.4a11 11 0 0 0 5 5l1.4-2.2L19 14.5V18a2 2 0 0 1-2 2A13 13 0 0 1 3 6a2 2 0 0 1 2-2z" />
  </Svg>
);
const ChatIcon = () => (
  <Svg>
    <path d="M20 11.5a8 8 0 0 1-11.7 7L4 20l1.5-4.2A8 8 0 1 1 20 11.5z" />
  </Svg>
);
const MessengerIcon = () => (
  <Svg>
    <path d="M12 3a9 9 0 0 0-9 9c0 3 1.5 5.5 3.8 7v3l3-1.7A9 9 0 1 0 12 3z" />
    <path d="M7.5 13.5l3-3.2 2.2 2 3-2.8" />
  </Svg>
);

const rowBase =
  "group/row flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition-colors duration-200 hover:bg-brand-tint focus-visible:bg-brand-tint focus-visible:outline-none motion-reduce:transition-none";

const tone = {
  brand:
    "bg-brand-soft text-brand group-hover/row:bg-brand group-hover/row:text-white",
  green:
    "bg-success-soft text-success group-hover/row:bg-success group-hover/row:text-white",
};

const Row = ({ href, icon, color, title, hint, external }) => (
  <a
    href={href}
    {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    className={rowBase}
  >
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-lg transition-colors duration-200 motion-reduce:transition-none",
        tone[color],
      )}
    >
      {icon}
    </span>
    <span className="min-w-0">
      <span className="block font-medium text-ink group-hover/row:text-brand">
        {title}
      </span>
      <span className="block truncate text-xs text-ink-soft">{hint}</span>
    </span>
  </a>
);

const ContactMenu = () => {
   const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const hello = encodeURIComponent("Hello PURON, I have a question.");

  return(
    <div
      ref={wrapRef}
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >

      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Contact us"
        aria-expanded={open}
        aria-controls="contact-menu"
        className={cn(
          "grid size-9 place-items-center rounded-lg text-ink transition-colors duration-200 hover:bg-muted hover:text-brand motion-reduce:transition-none md:size-11",
          open && "bg-muted text-brand",
        )}
      >
        <Headset className="size-5 md:size-6" />
      </button>

      <div
        id="contact-menu"
        className={cn(
          "absolute right-0 top-full z-40 mt-3 w-72 max-w-[calc(100vw-1rem)] origin-top-right rounded-2xl border border-line bg-surface shadow-xl shadow-brand-navy/15 transition duration-200 ease-out motion-reduce:transition-none",
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-1 scale-95 opacity-0",
        )}
      >
        <span
          aria-hidden="true"
          className="absolute -top-1.5 right-3 size-3 rotate-45 rounded-[2px] bg-brand-navy md:right-4"
        />
        <div className="overflow-hidden rounded-2xl">
          <div className="bg-linear-to-br from-brand-navy via-brand-deep to-brand px-4 py-4 text-white">
            <p className="font-serif text-lg leading-tight">
              We are here to help
            </p>
            <p className="mt-0.5 text-xs text-white/75">
              Ask about variants, colours, delivery or your order.
            </p>
          </div>

          <div className="flex flex-col gap-0.5 p-2">
            <Row
              href={`tel:${CONTACT.phone}`}
              icon={<PhoneIcon />}
              color="brand"
              title="Call us"
              hint={CONTACT.phone}
            />
            <Row
              href={`https://wa.me/${CONTACT.whatsapp}?text=${hello}`}
              icon={<ChatIcon />}
              color="green"
              title="WhatsApp"
              hint="Chat with us"
              external
            />

            {CONTACT.messenger && (
              <Row
                href={`https://m.me/${CONTACT.messenger}`}
                icon={<MessengerIcon />}
                color="brand"
                title="Messenger"
                hint="Message our page"
                external
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContactMenu