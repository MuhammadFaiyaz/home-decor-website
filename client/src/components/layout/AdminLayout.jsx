import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { cn } from "../../utils/cn.js";
import Button from "../ui/Button.jsx";
import Brand from "../ui/Brand.jsx";

const NAV_ITEMS = [
  { to: "/admin/products", label: "Products" },
  { to: "/admin/categories", label: "Categories" },
];

const linkClass = ({ isActive }) =>
  cn(
    "block rounded-lg px-3.5 py-3 text-sm transition",
    isActive
      ? "bg-brand-soft font-semibold text-brand"
      : "text-admin-text hover:bg-admin-bg hover:text-admin-ink",
  );

const MenuIcon = () => (
  <svg
    className="size-6"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

const CloseIcon = () => (
  <svg
    className="size-6"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const AdminLayout = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuButtonRef = useRef();
  const asideRef = useRef();

  // Escape closes the mobile drawer
  useEffect(() => {
    if (!open) return;

    // Short wait so the drawer is visible before it receives focus
    const focusTimer = setTimeout(() => {
      asideRef.current?.querySelector("button")?.focus({ preventScroll: true });
    }, 50);

    const onKey = (e) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKey);

    // Stop the page behind the drawer from scrolling
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // If the screen grows to laptop size, close the drawer (the sidebar is permanent there)
  useEffect(() => {
    const mq = window.matchMedia("(min-width:1024px)");
    const onChange = (e) => e.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Closes the drawer and gives focus back to the menu button
  const closeDrawer = () => {
    setOpen(false);
    menuButtonRef.current?.focus();
  };

  const handleLogout = async () => {
    navigate("/", { replace: true });
    await logout().catch(() => {}); // state is cleared in finally, even if the request fails
  };

  return (
    <div className="min-h-screen bg-admin-bg lg:flex">
      {/* Top bar: mobile and tablet only */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-1 border-b border-admin-line bg-surface px-2 lg:hidden">
        <button
          type="button"
          ref={menuButtonRef}
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="admin-sidebar"
          className="flex size-12 items-center justify-center rounded-lg text-admin-ink hover:bg-admin-bg"
        >
          <MenuIcon />
        </button>
        <span className="flex items-center gap-3">
          <Brand className="h-5" />
          <span className="text-xs font-medium text-admin-soft">Admin</span>
        </span>
      </header>

      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={closeDrawer}
        className={cn(
          "fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ease-out motion-reduce:transition-none lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        id="admin-sidebar"
        ref={asideRef}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col gap-6 overflow-y-auto overscroll-contain border-r border-admin-line bg-surface p-4",
          "transition-[translate,visibility] motion-reduce:transition-none",
          open
            ? "visible translate-x-0 shadow-2xl duration-300 ease-out"
            : "invisible -translate-x-full duration-200 ease-in",
          "lg:visible lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-60 lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:shadow-none 2xl:w-64",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <Link
            to="/admin/products"
            onClick={() => setOpen(false)}
            aria-label="PURON admin, products"
            className="px-3.5"
          >
            <Brand className="h-6" />
            <span className="mt-2 block text-xs font-medium text-admin-soft">
              Admin
            </span>
          </Link>

          {/* Mobile and tablet only: the sidebar is permanent on laptop */}
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close menu"
            className="-mr-2 -mt-2 flex size-12 shrink-0 items-center justify-center rounded-lg text-admin-soft hover:bg-admin-bg hover:text-admin-ink lg:hidden"
          >
            <CloseIcon />
          </button>
        </div>

        <nav aria-label="Admin" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}

          <span
            aria-disabled="true"
            className="block cursor-not-allowed px-3.5 py-3 text-sm text-admin-soft"
          >
            Orders (soon)
          </span>

          <Link
            to="/"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3.5 py-3 text-sm text-admin-text hover:bg-admin-bg hover:text-admin-ink"
          >
            Back to shop
          </Link>
        </nav>

        {/* Signed-in admin and log out, pinned to the bottom */}
        <div className="mt-auto flex flex-col gap-3 border-t border-admin-line pt-4">
          <div className="min-w-0 px-1">
            <p className="truncate text-sm font-medium text-admin-ink">
              {user.name}
            </p>
            <p className="truncate text-xs text-admin-soft">{user.email}</p>
          </div>
          <Button variant="secondary" onClick={handleLogout} fullWidth>
            Log out
          </Button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 lg:px-10 lg:py-8">
        <div className="mx-auto w-full max-w-6xl 2xl:max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
