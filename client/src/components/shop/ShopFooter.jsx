import { SITE } from "../../config/site.js";
import { cn } from "../../utils/cn.js";
import { Link } from "react-router";

const year = new Date().getFullYear();

// The three links become real <Link>s when those pages exist
const ShopFooter = ({ className }) => (
  <footer className={cn("bg-brand-navy text-white pb-15", className)}>
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-1.5 px-4 py-8 text-sm md:flex-row md:items-center md:justify-between md:px-8">
      <p className="font-bold tracking-wide md:hidden">{SITE.name}</p>
      <p className="text-white/85 md:hidden">{SITE.tagline}</p>
      <p className="hidden text-white/85 md:block">
        &copy; {year} {SITE.name} · {SITE.tagline}
      </p>
      <p className="flex flex-wrap items-center gap-x-3 text-white/85">
        <Link
          to="/track-order"
          className="font-semibold text-white hover:underline"
        >
          Track order
        </Link>
        <span aria-hidden="true">·</span>
        <span>Delivery · Returns · Contact</span>
      </p>
      <p className="text-white/70 md:hidden">
        &copy; {year} {SITE.name}
      </p>
    </div>
  </footer>
);

export default ShopFooter;
