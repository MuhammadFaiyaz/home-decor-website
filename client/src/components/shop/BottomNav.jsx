import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useCartCount } from "../../hooks/useCartCount.js";
import { cn } from "../../utils/cn.js";
import {
  CartIcon,
  GridIcon,
  HomeIcon,
  SearchIcon,
  UserIcon,
} from "../ui/icons.jsx";

// Same background as the footer. Open ShopFooter.jsx, copy the bg-* class
// of the <footer> tag and put it here (bg-brand-navy is my guess).
const NAV_BG = "bg-brand-navy";

// Cuts a round notch out of the top middle of the bar
const NOTCH =
  "radial-gradient(circle 30px at 50% -4px, transparent 29px, #000 30.5px)";

// True while the footer is on screen behind the nav. The bottom margin makes
// it switch just as the footer reaches the nav, not when it is far below.
const useFooterVisible = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "0px 0px -70px 0px" },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return visible;
};

const BottomNav = ({ onMenu, onSearch }) => {
  const { isAuthenticated } = useAuth();
  const count = useCartCount();
  const onFooter = useFooterVisible();

  const item =
    "flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-semibold transition-colors";
  const idle = onFooter
    ? "text-ink/75 hover:text-ink"
    : "text-white/85 hover:text-white";
  const active = onFooter ? "text-brand-navy" : "text-accent";
  const link = ({ isActive }) => cn(item, isActive ? active : idle);

  return (
    <nav
      aria-label="Main"
      style={{ bottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      className="fixed inset-x-2.5 z-30 lg:hidden"
    >
      {/* Outside the masked bar, so the notch does not cut the button */}
      <Link
        to="/cart"
        aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
        className={cn(
          "absolute -top-6.5 left-1/2 z-10 grid size-11 -translate-x-1/2 place-items-center rounded-full shadow-[0_2px_6px_rgba(0,0,0,0.32)] transition-colors active:scale-95",
          onFooter ? "bg-brand-light text-brand-navy" : "bg-accent text-ink",
        )}
      >
        <CartIcon className="size-5" />
        {count > 0 && (
          <span
            className={cn(
              "absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold leading-4 transition-colors",
              onFooter ? "bg-brand text-white" : "bg-brand-navy text-white",
            )}
          >
            {count}
          </span>
        )}
      </Link>

      <div
        style={{ maskImage: NOTCH, WebkitMaskImage: NOTCH }}
        className={cn(
          "flex items-stretch rounded-[24px] px-1 transition-colors duration-300 min-[480px]:rounded-[30px] min-[480px]:px-10",
          onFooter ? "bg-accent" : NAV_BG,
        )}
      >
        <NavLink to="/" end className={link}>
          <HomeIcon className="size-5" />
          Home
        </NavLink>

        <button
          type="button"
          onClick={onMenu}
          aria-controls="shop-menu"
          className={cn(item, idle)}
        >
          <GridIcon className="size-5" />
          Menu
        </button>

        {/* Empty slot under the cart button: only the label sits at the bottom */}
        <div
          aria-hidden="true"
          className={cn(
            "flex flex-1 items-end justify-center pb-1.5 text-[11px] font-semibold transition-colors",
            idle,
          )}
        >
          Cart
        </div>

        <button type="button" onClick={onSearch} className={cn(item, idle)}>
          <SearchIcon className="size-5" />
          Search
        </button>

        <NavLink to={isAuthenticated ? "/profile" : "/login"} className={link}>
          <UserIcon className="size-5" />
          Account
        </NavLink>
      </div>
    </nav>
  );
};

export default BottomNav;
