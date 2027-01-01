import {
  LayoutDashboard,
  LogOut,
  Package,
  Tag,
  UserRound,
  FolderTree,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useCategories } from "../../hooks/useCategories.js";
import { cn } from "../../utils/cn.js";
import Drawer from "../ui/Drawer.jsx";

const Section = ({ label, children }) => (
  <div className="flex flex-col gap-1">
    <p className="px-2.5 pb-1.5 pt-2 text-[10.5px] font-bold tracking-[0.09em] text-[#7f93c4]">
      {label}
    </p>
    {children}
  </div>
);

const Item = ({ to, icon: Icon, active, onClick, children }) => (
  <Link
    to={to}
    onClick={onClick}
    aria-current={active ? "page" : undefined}
    className={cn(
      "flex items-center gap-2.5 rounded-[5px] px-3 py-2.5 text-sm transition-colors",
      active
        ? "bg-brand font-semibold text-white"
        : "font-medium text-[#cdd8f0] hover:bg-white/10 hover:text-white",
    )}
  >
    <Icon className="size-[18px] shrink-0" />
    <span className="truncate">{children}</span>
  </Link>
);

const MobileMenu = ({ open, onClose, onNavigate }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { data: categories = [] } = useCategories();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const onSale = new URLSearchParams(search).get("sale") === "true";

  const handleLogout = () => {
    onNavigate();
    navigate("/", { replace: true });
    logout().catch(() => {});
  };

  return (
    <Drawer id="shop-menu" open={open} onClose={onClose} title="Menu" dark>
      <nav aria-label="Menu" className="flex flex-col gap-2">
        <Section label="SHOP">
          <Item
            to="/shop"
            icon={Package}
            active={pathname === "/shop" && !onSale}
            onClick={onNavigate}
          >
            All products
          </Item>
          <Link
            to="/shop?sale=true"
            onClick={onNavigate}
            className="flex items-center gap-2.5 rounded-[5px] bg-accent px-3 py-2.5 text-sm font-bold text-ink"
          >
            <Tag className="size-[18px] shrink-0" />
            Deals
          </Link>
        </Section>

        {categories.length > 0 && (
          <Section label="CATEGORIES">
            {categories.map((c) => (
              <Item
                key={c._id}
                to={`/category/${c.slug}`}
                icon={FolderTree}
                active={pathname === `/category/${c.slug}`}
                onClick={onNavigate}
              >
                {c.name}
              </Item>
            ))}
          </Section>
        )}

        {isAuthenticated && (
          <Section label="ACCOUNT">
            <Item
              to="/profile"
              icon={UserRound}
              active={pathname === "/profile"}
              onClick={onNavigate}
            >
              My profile
            </Item>
            {user.role === "admin" && (
              <Item
                to="/admin/products"
                icon={LayoutDashboard}
                onClick={onNavigate}
              >
                Admin panel
              </Item>
            )}
          </Section>
        )}
      </nav>

      {isAuthenticated ? (
        <div className="mt-auto flex items-center gap-2.5 border-t border-white/15 pt-3.5 text-white">
          <div className="grid size-8 shrink-0 place-items-center rounded-full bg-accent font-serif text-sm font-bold text-ink">
            {(user.name?.[0] || "U").toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold">{user.name}</p>
            <p className="truncate text-[11px] text-[#9fb1db]">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className="grid size-9 place-items-center rounded-lg text-[#9fb1db] hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-[18px]" />
          </button>
        </div>
      ) : (
        <div className="mt-auto flex flex-col gap-2 border-t border-white/15 pt-3.5">
          <Link
            to="/login"
            onClick={onNavigate}
            className="inline-flex h-11 items-center justify-center rounded-[10px] bg-brand text-sm font-semibold text-white"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            onClick={onNavigate}
            className="inline-flex h-11 items-center justify-center rounded-[10px] border border-white/30 text-sm font-semibold text-white hover:bg-white/10"
          >
            Create an account
          </Link>
        </div>
      )}
    </Drawer>
  );
};

export default MobileMenu;