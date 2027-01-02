import { useCallback, useEffect, useRef, useState } from "react";
import { Outlet, ScrollRestoration, useMatches } from "react-router";
import { cn } from "../../utils/cn.js";
import VerifyEmailBanner from "../auth/VerifyEmailBanner.jsx";
import BottomNav from "../shop/BottomNav.jsx";
import CategoryNav from "../shop/CategoryNav.jsx";
import FloatingCart from "../shop/FloatingCart.jsx";
import MobileMenu from "../shop/MobileMenu.jsx";
import MobileSearch from "../shop/MobileSearch.jsx";
import ShopFooter from "../shop/ShopFooter.jsx";
import ShopHeader from "../shop/ShopHeader.jsx";
import { useSettings } from "../../hooks/useSettings.js";

const ShopLayout = () => {
  // Product, cart and checkout pages have their own action bar:
  // no category bar and no bottom nav on small screens
  const focused = useMatches().some((m) => m.handle?.focused);
  const { data: settings } = useSettings();
  const announcement = settings?.announcementActive
    ? settings.announcementText
    : "";
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const openerRef = useRef(null);

  const openMenu = useCallback(() => {
    openerRef.current = document.activeElement; // to give focus back on close
    setMenuOpen(true);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    openerRef.current?.focus();
  }, []);

  // Close without moving focus (we are navigating to a new page)
  const closeOnNavigate = useCallback(() => setMenuOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  // Laptop size has no drawer and no bottom nav: close them if they were open
  useEffect(() => {
    const mq = window.matchMedia("(min-width:1024px)");
    const onChange = (e) => {
      if (!e.matches) return;
      setMenuOpen(false);
      setSearchOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <div className={cn("flex min-h-screen flex-col overflow-x-clip bg-surface")}>
      {/* New page: start at the top. Back button: return to where you were.
          Keyed by path only, so changing a filter does not jump to the top. */}
      <ScrollRestoration getKey={(location) => location.pathname} />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-surface focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-brand focus:shadow-lg"
      >
        Skip to content
      </a>

      {announcement && (
        <div className="hidden bg-brand-navy px-4 py-1.5 text-center text-xs text-white lg:block lg:py-2 lg:text-sm">
          {announcement}
        </div>
      )}

      <ShopHeader onMenu={openMenu} menuOpen={menuOpen} />
      <CategoryNav className="hidden lg:block" />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-3 py-1 focus:outline-none md:px-8 md:py-3"
      >
        <div className="mb-3 empty:hidden">
          <VerifyEmailBanner />
        </div>
        <Outlet />
      </main>
      <FloatingCart />
      <ShopFooter className={cn(!focused && "pb-24 lg:pb-0")} />

      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        onNavigate={closeOnNavigate}
      />
      <MobileSearch open={searchOpen} onClose={closeSearch} />
      {!focused && (
        <BottomNav onMenu={openMenu} onSearch={() => setSearchOpen(true)} />
      )}
    </div>
  );
};
export default ShopLayout;