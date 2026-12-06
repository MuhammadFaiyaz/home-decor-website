import { Outlet, ScrollRestoration, useMatches } from "react-router";
import { SITE } from "../../config/site.js";
import { cn } from "../../utils/cn.js";
import VerifyEmailBanner from "../auth/VerifyEmailBanner.jsx";
import CategoryNav from "../shop/CategoryNav.jsx";
import ShopFooter from "../shop/ShopFooter.jsx";
import ShopHeader from "../shop/ShopHeader.jsx";
import FloatingCart from "../shop/FloatingCart.jsx";

const ShopLayout = () => {
  // Product and cart pages hide the category bar on small screens
  const focused = useMatches().some((m) => m.handle?.focused);

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      {/* New page: start at the top. Back button: return to where you were.
          Keyed by path only, so changing a filter does not jump to the top. */}
      <ScrollRestoration
        getKey={(location) => {
          location.pathname;
        }}
      />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-surface focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-brand focus:shadow-lg"
      >
        Skip to content
      </a>

      <div className="bg-brand-navy px-4 py-2 text-center text-xs text-white md:text-sm">
        {SITE.announcement}
      </div>
      <ShopHeader />
      <CategoryNav className={cn(focused && "hidden lg:block")} />
      <main
        id="main"
        tabIndex={-1}
        className="w-full max-w-7xl flex-1 px-4 py-6 focus:outline-none md:px-8 md:py-8"
      >
        <div className="mb-4 empty:hidden">
          <VerifyEmailBanner />
        </div>
        <Outlet />
      </main>
      <FloatingCart />
      <ShopFooter />
    </div>
  );
};
export default ShopLayout;
