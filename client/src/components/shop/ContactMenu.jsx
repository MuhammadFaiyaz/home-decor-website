import { useEffect, useRef, useState } from "react";
import { CONTACT } from "../../config/site.js";
import { cn } from "../../utils/cn.js";
import { useSettings } from "../../hooks/useSettings.js";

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
// Official brand glyphs (filled, so they do not use the line-icon wrapper)
const WhatsAppLogo = () => (
  <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const MessengerLogo = () => (
  <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.24 0 0 4.952 0 11.64c0 3.499 1.434 6.521 3.769 8.61a.96.96 0 0 1 .323.683l.065 2.135a.96.96 0 0 0 1.347.85l2.381-1.053a.96.96 0 0 1 .641-.046A13 13 0 0 0 12 23.28c6.76 0 12-4.952 12-11.64S18.76 0 12 0m6.806 7.44c.522-.03.971.567.63 1.094l-4.178 6.457a.707.707 0 0 1-.977.208l-3.87-2.504a.44.44 0 0 0-.49.007l-4.363 3.01c-.637.438-1.415-.317-.995-.966l4.179-6.457a.706.706 0 0 1 .977-.21l3.87 2.505c.15.097.344.094.491-.007l4.362-3.008a.7.7 0 0 1 .364-.13" />
  </svg>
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

  const { data: settings } = useSettings();
  const hotline = settings?.hotline;
  const phone = hotline || CONTACT.phone;
  const whatsapp = hotline ? `88${hotline}` : CONTACT.whatsapp;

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
              href={`tel:${phone}`}
              icon={<PhoneIcon />}
              color="brand"
              title="Call us"
              hint={phone}
            />
            <Row
              href={`https://wa.me/${whatsapp}?text=${hello}`}
              icon={<WhatsAppLogo />}
              color="green"
              title="WhatsApp"
              hint="Chat with us"
              external
            />

            {CONTACT.messenger && (
              <Row
                href={`https://m.me/${CONTACT.messenger}`}
                icon={<MessengerLogo />}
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