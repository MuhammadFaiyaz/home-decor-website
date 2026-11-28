import { Link } from "react-router";
import { HOME_HERO, HOME_PROMO } from "../../config/site.js";
import { cn } from "../../utils/cn.js";
import { buttonStyles } from "../ui/Button.jsx";

const HomeHero = () => (
  <section aria-label="Featured" className="grid gap-4 lg:grid-cols-3 lg:gap-5">
    {/* No photo yet: a CSS gradient costs nothing to download */}
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl bg-linear-to-br from-brand-navy via-brand-deep to-brand p-6 text-white md:p-10 lg:p-12",
        HOME_PROMO.enabled ? "lg:col-span-2" : "lg:col-span-3",
      )}
    >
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

    {HOME_PROMO.enabled && (
      <section
        aria-label="Offer"
        className="flex flex-col justify-center gap-3 rounded-3xl bg-brand-soft p-6 md:p-8"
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

export default HomeHero;
