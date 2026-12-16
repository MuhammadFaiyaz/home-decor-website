import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useCartCount } from "../../hooks/useCartCount.js";

import Brand from "../ui/Brand.jsx";
import { CartIcon, MenuIcon, TruckIcon } from "../ui/icons.jsx";
import MobileMenu from "./MobileMenu.jsx";
import SearchBar from "./SearchBar.jsx";

// On phones the search lives in the bottom nav, so the header stays slim
const ShopHeader = ({ onMenu, menuOpen }) => {
  const { user, isAuthenticated } = useAuth();
  const count = useCartCount();
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-3 py-1.5 md:px-8 lg:gap-8 lg:py-4">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="shop-menu"
          className="-ml-2 flex size-11 items-center justify-center rounded-xl text-ink hover:bg-muted lg:hidden"
        >
          <MenuIcon />
        </button>

        <Link to="/" aria-label="PURON, home" className="shrink-0">
          <Brand className="h-6 md:h-7 lg:h-8" />
        </Link>

        <SearchBar key={q} className="hidden flex-1 lg:block" />

        <div className="ml-auto flex items-center gap-5 lg:ml-0 lg:gap-6">
          <Link
            to="/track-order"
            className="hidden items-center gap-2 text-sm font-semibold text-ink hover:text-brand lg:flex"
          >
            <TruckIcon className="size-6" />
            Track order
          </Link>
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
            className="hidden lg:flex min-h-11 items-center font-semibold text-ink hover:text-brand"
          >
            <span className="relative">
              <CartIcon className="size-6" />
              <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-ink">
                {count}
              </span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default ShopHeader;
