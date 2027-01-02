import { Link } from "react-router";
import { useEffect, useRef, useState } from "react";
import { useSettings } from "../../hooks/useSettings.js";
import { resized } from "../../utils/imageUrl.js";
import { HOME_HERO } from "../../config/site.js";
import { cn } from "../../utils/cn.js";

const DELAY = 3000;
const arrow =
  "absolute top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-lg text-ink";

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
      className="relative grid h-full min-h-64 overflow-hidden rounded-3xl bg-brand-navy md:min-h-96"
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

  // No active banner: the page starts with the products
  return (
    <>
      <h1 className="sr-only">{HOME_HERO.title}</h1>

      {(isPending || banners.length > 0) && (
        <section aria-label="Featured">
          {isPending ? (
            <div className="min-h-64 animate-pulse rounded-3xl bg-line/70 md:min-h-96" />
          ) : (
            <Slider banners={banners} />
          )}
        </section>
      )}
    </>
  );
};

export default HomeHero;