import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useCartCount } from "../../hooks/useCartCount.js";

import Brand from "../ui/Brand.jsx";
import { CartIcon, MenuIcon } from "../ui/icons.jsx";
import MobileMenu from "./MobileMenu.jsx";
import SearchBar from "./SearchBar.jsx";

const ShopHeader = () => {
  const { user, isAuthenticated } = useAuth();
  const count = useCartCount();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const [params] = useSearchParams();

  const q = params.get("q") ?? "";

  // Close and return focus to the menu button
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  // Close without moving focus (we are navigating to a new page)
  const closeOnNavigate = useCallback(() => {
    setMenuOpen(false);
  }, []);

  // The menu button disappears at laptop size: close the drawer if it was open
  useEffect(() => {
    const mq = window.matchMedia("(min-width:1024px)");
    const onChange = (e) => e.matches && setMenuOpen(false);
    mq.addEventListener("change", onChange);
    return mq.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3 md:px-8 lg:gap-8 lg:py-4">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="shop-menu"
          className="-ml-2 flex size-12 items-center justify-center rounded-xl text-ink hover:bg-muted lg:hidden"
        >
          <MenuIcon />
        </button>

        <Link to="/" aria-label="PURON, home" className="shrink-0">
          <Brand className="h-6 md:h-7 lg:h-8" />
        </Link>

        <SearchBar key={q} className="hidden flex-1 lg:block" />

        <div className="ml-auto flex items-center gap-5 lg:ml-0 lg:gap-6">
          <Link
            to={isAuthenticated ? "/profile" : "/login"}
            className="hidden text-sm leading-tight hover:text-brand md:block"
          >
            <span className="block font-semibold text-ink">
              {isAuthenticated ? `Hi, ${user.name.split(" ")[0]}` : "Sign in"}
            </span>
            <span className="block text-ink-soft">Account</span>
          </Link>

          <Link
            to="/cart"
            aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
            className="flex min-h-12 items-center gap-2 font-semibold text-ink hover:text-brand"
          >
            <span className="flex items-center gap-1">
              <span className="relative">
                <CartIcon className="size-6" />

                <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-ink">
                  {count}
                </span>
              </span>

            </span>
          </Link>
        </div>
      </div>

      {/* Search row: mobile and tablet */}
      <div className="px-4 pb-3 md:px-8 lg:hidden">
        <SearchBar key={q} />
      </div>
      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        onNavigate={closeOnNavigate}
      />
    </header>
  );
};

export default ShopHeader;
