import { Link, useSearchParams } from "react-router";
import { useCartCount } from "../../hooks/useCartCount.js";
import Brand from "../ui/Brand.jsx";
import { CartIcon, MenuIcon } from "../ui/icons.jsx";
import AccountMenu from "./AccountMenu.jsx";
import ContactMenu from "./ContactMenu.jsx";
import SearchBar from "./SearchBar.jsx";

// Phones: slim header. Search and cart live in the bottom nav.
const ShopHeader = ({ onMenu, menuOpen }) => {
  const count = useCartCount();
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-1 md:gap-3 md:px-8 md:py-2.5 lg:gap-8 lg:py-3.5">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="shop-menu"
          className="flex size-9 items-center justify-center rounded-lg text-ink hover:bg-muted md:-ml-2 md:size-11 lg:hidden"
        >
          <MenuIcon className="size-5 md:size-6" />
        </button>

        <Link to="/" aria-label="PURON, home" className="shrink-0">
          <Brand className="h-5 md:h-7 lg:h-8" />
        </Link>

        <SearchBar
          key={q}
          className="hidden flex-1 lg:mx-auto lg:block lg:max-w-xl"
        />

        <div className="ml-auto flex items-center gap-1 lg:ml-0 lg:gap-4">
          <ContactMenu />

          {/* Laptops only: phones have the cart in the bottom nav */}
          <Link
            to="/cart"
            aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
            className="hidden min-h-11 items-center font-semibold text-ink hover:text-brand lg:flex"
          >
            <span className="relative">
              <CartIcon className="size-6" />
              <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-ink">
                {count}
              </span>
            </span>
          </Link>

          <AccountMenu />
        </div>
      </div>
    </header>
  );
};

export default ShopHeader;
