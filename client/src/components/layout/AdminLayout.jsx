import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import {
  Boxes,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Store,
  X,
  Settings,
  Ticket,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useAdminOrderStats } from "../../hooks/useAdminOrders.js";
import { cn } from "../../utils/cn.js";
import Brand from "../ui/Brand.jsx";

const NAV_SECTIONS = [
  {
    label: "OVERVIEW",
    items: [
      { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    ],
  },
  {
    label: "SALES",
    items: [
      {
        to: "/admin/orders",
        label: "Orders",
        icon: ShoppingBag,
        badgeKey: "pendingOrders",
      },
    ],
  },
  {
    label: "CATALOG",
    items: [
      { to: "/admin/products", label: "Products", icon: Package },
      { to: "/admin/categories", label: "Categories", icon: FolderTree },
      { to: "/admin/inventory", label: "Inventory", icon: Boxes },
    ],
  },
  {
    label: "STORE",
    items: [
      { to: "/", label: "Back to shop", icon: Store, externalStyle: true },
    ],
  },
  {
    label: "MARKETING",
    items: [{ to: "/admin/coupons", label: "Coupons", icon: Ticket }],
  },
  {
    label: "STORE",
    items: [
      { to: "/admin/settings", label: "Settings", icon: Settings },
      { to: "/", label: "Back to shop", icon: Store, externalStyle: true },
    ],
  },
];

const CRUMB_LABELS = {
  "/admin": "Dashboard",
  "/admin/orders": "Orders",
  "/admin/products": "Products",
  "/admin/categories": "Categories",
  "/admin/inventory": "Inventory",
  "/admin/coupons": "Coupons",
  "/admin/settings": "Settings",
};

const SidebarContent = ({
  user,
  pendingOrders = 0,
  onNavigate,
  onLogout,
  onClose,
  showClose = false,
}) => (
  <aside className="flex h-full w-60 flex-col bg-brand-navy px-3.5 py-5 text-[#cdd8f0]">
    <div className="flex items-center justify-between px-2 pb-4">
      <Link
        to="/admin"
        onClick={onNavigate}
        aria-label="PURON admin dashboard"
        className="flex items-center gap-2 text-white"
      >
        <Brand className="h-6 brightness-0 invert" />
      </Link>
      {showClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="grid size-10 place-items-center rounded-lg text-[#cdd8f0] transition-colors hover:bg-white/10"
        >
          <X className="size-5" />
        </button>
      )}
    </div>

    <nav
      aria-label="Admin navigation"
      className="flex flex-1 flex-col gap-1 overflow-y-auto"
    >
      {NAV_SECTIONS.map((section) => (
        <div key={section.label} className="mt-2 first:mt-0">
          <div className="px-2.5 pb-1.5 pt-2 text-[10.5px] font-bold tracking-[0.09em] text-[#7f93c4]">
            {section.label}
          </div>
          {section.items.map((item) => {
            const Icon = item.icon;
            const badge = item.badgeKey === "pendingOrders" ? pendingOrders : 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors duration-150",
                    !item.externalStyle && isActive
                      ? "bg-brand font-semibold text-white"
                      : "text-[#cdd8f0] hover:bg-white/10 hover:text-white",
                  )
                }
              >
                <Icon className="size-[18px] shrink-0" />
                <span>{item.label}</span>
                {badge > 0 && (
                  <span className="ml-auto rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-admin-ink">
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>
      ))}
    </nav>

    <div className="mt-4 flex items-center gap-2.5 border-t border-white/15 pt-3.5 text-white">
      <div className="grid size-8 shrink-0 place-items-center rounded-full bg-accent font-serif text-sm font-bold text-admin-ink">
        {(user?.name?.[0] || "A").toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">
          {user?.name || "Admin"}
        </p>
        <p className="truncate text-[11px] text-[#9fb1db]">
          {user?.email || ""}
        </p>
      </div>
      <button
        type="button"
        onClick={onLogout}
        aria-label="Log out"
        className="grid size-9 place-items-center rounded-lg text-[#9fb1db] transition-colors hover:bg-white/10 hover:text-white"
      >
        <LogOut className="size-[18px]" />
      </button>
    </div>
  </aside>
);

const AdminLayout = () => {
  const { data: stats } = useAdminOrderStats();
  const pendingOrders = stats?.counts?.pending ?? 0;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const menuButtonRef = useRef(null);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const currentLabel =
    Object.entries(CRUMB_LABELS).find(([path]) =>
      path === "/admin"
        ? location.pathname === path
        : location.pathname.startsWith(path),
    )?.[1] ?? "Admin";

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        desktopSearchRef.current?.focus();
      } else if (e.key === "Escape") {
        setDrawerOpen(false);
        setMobileSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lock background scroll while mobile drawer is open
  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  // Close drawer & search panel on desktop resize
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => {
      if (e.matches) {
        setDrawerOpen(false);
        setMobileSearchOpen(false);
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Focus mobile search input once opening transition starts
  useEffect(() => {
    if (!mobileSearchOpen) return;
    const timer = setTimeout(() => {
      mobileSearchRef.current?.focus({ preventScroll: true });
    }, 80);
    return () => clearTimeout(timer);
  }, [mobileSearchOpen]);

  const closeDrawer = () => {
    setDrawerOpen(false);
    menuButtonRef.current?.focus({ preventScroll: true });
  };

  const submitSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileSearchOpen(false);
    navigate(q ? `/admin/orders?q=${encodeURIComponent(q)}` : "/admin/orders");
  };

  const handleLogout = async () => {
    navigate("/", { replace: true });
    await logout().catch(() => {});
  };

  return (
    <div className="flex min-h-screen bg-admin-bg text-admin-text">
      {/* Desktop permanent sidebar */}
      <div className="sticky top-0 hidden h-screen shrink-0 lg:block">
        <SidebarContent
          user={user}
          pendingOrders={pendingOrders}
          onLogout={handleLogout}
        />
      </div>

      {/* Mobile slide-over drawer (stays mounted for smooth close transition) */}
      <div
        aria-hidden={!drawerOpen}
        className={cn(
          "fixed inset-0 z-50 flex transition-[visibility] motion-reduce:transition-none lg:hidden",
          drawerOpen
            ? "visible duration-300 ease-out"
            : "invisible delay-200 duration-200 ease-in",
        )}
      >
        <button
          type="button"
          tabIndex={drawerOpen ? 0 : -1}
          aria-label="Close menu backdrop"
          onClick={closeDrawer}
          className={cn(
            "fixed inset-0 bg-black/55 transition-opacity motion-reduce:transition-none",
            drawerOpen
              ? "opacity-100 duration-300 ease-out"
              : "pointer-events-none opacity-0 duration-200 ease-in",
          )}
        />
        <div
          className={cn(
            "relative z-10 h-full max-w-[85vw] transition-transform will-change-transform motion-reduce:transition-none",
            drawerOpen
              ? "translate-x-0 shadow-2xl duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              : "-translate-x-full duration-200 ease-[cubic-bezier(0.4,0,1,1)]",
          )}
        >
          <SidebarContent
            user={user}
            pendingOrders={pendingOrders}
            showClose
            onClose={closeDrawer}
            onNavigate={() => setDrawerOpen(false)}
            onLogout={handleLogout}
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-[58px] items-center gap-2.5 border-b border-admin-line bg-surface px-3 lg:h-16 lg:px-7">
          <button
            type="button"
            ref={menuButtonRef}
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            className="grid size-[38px] place-items-center rounded-[10px] border border-admin-line text-admin-ink transition-colors hover:bg-admin-bg lg:hidden"
          >
            <Menu className="size-5" />
          </button>

          <Link
            to="/admin"
            aria-label="PURON admin home"
            className="flex items-center lg:hidden"
          >
            <Brand variant="light" className="h-6" />
          </Link>

          <div className="hidden text-[13px] text-admin-soft lg:block">
            Admin &nbsp;/&nbsp;{" "}
            <strong className="font-semibold text-brand">{currentLabel}</strong>
          </div>

          <div className="ml-auto flex items-center gap-1.5 lg:gap-2.5">
            <form
              onSubmit={submitSearch}
              className="relative hidden items-center lg:flex"
            >
              <Search className="pointer-events-none absolute left-3 size-4 text-admin-soft" />
              <input
                ref={desktopSearchRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Order number, name or phone"
                className="h-[38px] w-[300px] rounded-[10px] border border-admin-line bg-[#f8fafd] pl-9 pr-10 text-[13px] text-admin-ink transition-colors focus:border-brand focus:bg-surface focus:outline-none"
              />
              <kbd className="pointer-events-none absolute right-2.5 rounded-[6px] border border-admin-line bg-surface px-1.5 text-[11px] font-semibold text-admin-soft">
                /
              </kbd>
            </form>

            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Search orders"
              aria-expanded={mobileSearchOpen}
              className={cn(
                "grid size-[38px] place-items-center rounded-[10px] text-admin-ink transition-colors hover:bg-admin-bg lg:hidden",
                mobileSearchOpen && "bg-brand-soft text-brand",
              )}
            >
              <Search className="size-5" />
            </button>

            <Link
              to="/"
              className="hidden h-[38px] items-center gap-1.5 rounded-[10px] border border-admin-line px-3 text-[13px] font-semibold text-admin-ink transition-colors hover:bg-[#f8fafd] lg:inline-flex"
            >
              <Store className="size-[17px] text-brand" />
              <span>View shop</span>
              <ExternalLink className="size-3.5 text-admin-soft" />
            </Link>

            <a href="/" target="_blank" rel="noopener noreferrer"
              className="grid size-[38px] place-items-center rounded-[10px] text-admin-ink transition-colors hover:bg-admin-bg lg:hidden"
            >
              <Store className="size-5 text-brand" />
            </a>
          </div>
        </header>

        {/* Mobile expandable search (smooth grid-row open & close) */}
        <div
          aria-hidden={!mobileSearchOpen}
          className={cn(
            "sticky top-[58px] z-20 grid overflow-hidden border-b border-admin-line bg-surface transition-[grid-template-rows,opacity,box-shadow] motion-reduce:transition-none lg:hidden",
            mobileSearchOpen
              ? "grid-rows-[1fr] opacity-100 shadow-md duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
              : "pointer-events-none grid-rows-[0fr] border-b-0 opacity-0 shadow-none duration-180 ease-in",
          )}
        >
          <div className="min-h-0">
            <form onSubmit={submitSearch} className="p-3">
              <div className="flex h-11 items-center gap-2 rounded-[10px] border-2 border-brand px-3">
                <Search className="size-[18px] text-brand" />
                <input
                  ref={mobileSearchRef}
                  type="search"
                  tabIndex={mobileSearchOpen ? 0 : -1}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Order number, name or phone"
                  className="w-full bg-transparent text-sm text-admin-ink focus:outline-none"
                />
              </div>
              <small className="mt-1.5 block text-xs text-admin-soft">
                Press Enter to search your orders
              </small>
            </form>
          </div>
        </div>

        <main className="mx-auto w-full max-w-[1220px] flex-1 px-2 py-4 lg:px-[30px] lg:py-[26px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
