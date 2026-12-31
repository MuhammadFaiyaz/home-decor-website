import { Link } from "react-router";
import { useEffect, useRef, useState } from "react";
import { useSettings } from "../../hooks/useSettings.js";
import { resized } from "../../utils/imageUrl.js";
import { HOME_HERO, HOME_PROMO } from "../../config/site.js";
import { cn } from "../../utils/cn.js";
import { buttonStyles } from "../ui/Button.jsx";

const DELAY = 5000;
const arrow =
  "absolute top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-lg text-ink";

const StaticHero = () => (
  <div className="relative h-full overflow-hidden rounded-3xl bg-linear-to-br from-brand-navy via-brand-deep to-brand p-6 text-white md:p-10 lg:p-12">
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-white/10"
    />
    <div className="relative max-w-xl">
      <h1 className="font-serif text-3xl leading-tight md:text-4xl lg:text-5xl">
        {HOME_HERO.title}
      </h1>
      <p className="mt-3 text-white/90 md:text-lg">{HOME_HERO.subtitle}</p>
      <Link
        to={HOME_HERO.ctaTo}
        className={buttonStyles({ variant: "accent", className: "mt-6" })}
      >
        {HOME_HERO.ctaLabel}
      </Link>
    </div>
  </div>
);

const Slider = ({ banners }) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const count = banners.length;
  const current = index % count;

  const go = (step) => setIndex((current + step + count) % count);

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setIndex((current + 1) % count), DELAY);
    return () => clearTimeout(timer);
  }, [current, paused, count]);

  return (
    <div
      aria-roledescription="carousel"
      className="relative grid h-full min-h-64 overflow-hidden rounded-3xl bg-brand-navy md:min-h-80"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const moved = e.changedTouches[0].clientX - touchX.current;
        if (count > 1 && Math.abs(moved) > 40) go(moved < 0 ? 1 : -1);
      }}
    >
      <h1 className="sr-only">{HOME_HERO.title}</h1>

      {banners.map((b, i) => (
        <Link
          key={b.imagePublicId || i}
          to={b.linkUrl || "/shop"}
          className={cn(
            "relative col-start-1 row-start-1 flex items-end text-white transition-opacity duration-500 motion-reduce:transition-none",
            i === current ? "opacity-100" : "invisible opacity-0",
          )}
        >
          {b.imageUrl && (
            <img
              src={resized(b.imageUrl, 1280)}
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              className="absolute inset-0 size-full object-cover"
            />
          )}
          <div className="relative w-full bg-black/40 p-5 pb-12 md:p-8 md:pb-14">
            <h2 className="font-serif text-2xl leading-tight md:text-4xl">
              {b.title}
            </h2>
            {b.subtitle && <p className="mt-2 md:text-lg">{b.subtitle}</p>}
          </div>
        </Link>
      ))}

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous banner"
            className={cn(arrow, "left-2")}
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next banner"
            className={cn(arrow, "right-2")}
          >
            ›
          </button>
          <div className="absolute inset-x-0 bottom-2 flex justify-center">
            {banners.map((b, i) => (
              <button
                key={b.imagePublicId || i}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Banner ${i + 1}`}
                aria-current={i === current}
                className="grid size-6 place-items-center"
              >
                <span
                  className={cn(
                    "size-2 rounded-full",
                    i === current ? "bg-white" : "bg-white/50",
                  )}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const HomeHero = () => {
  const { data, isPending } = useSettings();
  const banners = (data?.heroBanners ?? []).filter(
    (b) => b.isActive && (b.imageUrl || b.title),
  );

  return (
    <section
      aria-label="Featured"
      className="grid gap-4 lg:grid-cols-3 lg:gap-5"
    >
      <div className={HOME_PROMO.enabled ? "lg:col-span-2" : "lg:col-span-3"}>
        {isPending ? (
          <div className="h-full min-h-64 animate-pulse rounded-3xl bg-line/70 md:min-h-80" />
        ) : banners.length ? (
          <Slider banners={banners} />
        ) : (
          <StaticHero />
        )}
      </div>

      {HOME_PROMO.enabled && (
        <section
          aria-label="Offer"
          className="hidden flex-col justify-center gap-3 rounded-3xl bg-brand-soft p-6 md:p-8 lg:flex"
        >
          <span className="self-start rounded-full bg-accent px-3 py-1 text-xs font-bold text-ink">
            {HOME_PROMO.tag}
          </span>
          <h2 className="font-serif text-2xl leading-snug text-brand-navy md:text-3xl">
            {HOME_PROMO.title}
          </h2>
          <Link
            to={HOME_PROMO.to}
            className="self-start py-2 font-semibold text-brand underline-offset-4 hover:underline"
          >
            {HOME_PROMO.linkLabel}
          </Link>
        </section>
      )}
    </section>
  );
};

export default HomeHero;
