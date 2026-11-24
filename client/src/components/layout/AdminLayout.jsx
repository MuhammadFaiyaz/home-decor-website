import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { cn } from "../../utils/cn.js";
import Button from "../ui/Button.jsx";


const NAV_ITEMS = [
  { to: "/admin/products", label: "Products" },
  { to: "/admin/categories", label: "Categories" },
];

const linkClass = ({ isActive }) =>
  cn(
    "block rounded-lg px-3.5 py-3 text-sm transition",
    isActive
      ? "bg-blood-soft font-semibold text-blood"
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

const AdminLayout = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Escape closes the mobile drawer
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return ()=> document.removeEventListener("keydown", onKey);
  }, [open]);

  const handleLogout = async () => {
    navigate("/", { replace: true });
    await logout().catch(()=>{}); // state is cleared in finally, even if the request fails
  };

  return (
    <div className="min-h-screen bg-admin-bg lg:flex">
      {/* Top bar: mobile and tablet only */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-1 border-b border-admin-line bg-surface px-2 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="admin-sidebar"
          className="flex size-12 items-center justify-center rounded-lg text-admin-ink hover:bg-admin-bg"
        >
          <MenuIcon />
        </button>
        <span className="font-serif text-lg font-semibold text-admin-ink">
          Admin
        </span>
      </header>

      {/* Backdrop behind the drawer */}
      {open && (
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        id="admin-sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col gap-6 border-r border-admin-line bg-surface p-4 transition-[transform,visibility] duration-200 motion-reduce:transition-none",
          "lg:visible lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-60 lg:shrink-0 lg:translate-x-0 2xl:w-64",
          open ? "visible translate-x-0" : "invisible -translate-x-full",
        )}
      >
        <Link
          to="/admin/products"
          onClick={() => setOpen(false)}
          className="px-3.5 font-serif text-xl font-semibold text-admin-ink"
        >
          Home Décor
          <span className="block font-sans text-xs font-medium text-admin-soft">
            Admin
          </span>
        </Link>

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
