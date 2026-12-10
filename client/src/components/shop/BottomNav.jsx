import {
  CartIcon,
  GridIcon,
  HomeIcon,
  SearchIcon,
  UserIcon,
} from "../ui/icons.jsx";

const base =
  "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition";
const link = ({ isActive }) =>
  cn(base, isActive ? "text-brand" : "text-ink-soft");

// Phones and tablets only. Menu and Search are buttons, the rest are links.
const BottomNav = ({ onMenu, onSearch }) => {
  const { isAuthenticated } = useAuth();
  const count = useCartCount();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <NavLink to="/" end className={link}>
        <HomeIcon />
        Home
      </NavLink>

      <button
        type="button"
        onClick={onMenu}
        aria-controls="shop-menu"
        className={cn(base, "text-ink-soft")}
      >
        <GridIcon />
        Menu
      </button>

      <NavLink
        to="/cart"
        aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
        className={link}
      >
        <span className="relative">
          <CartIcon />
          {count > 0 && (
            <span className="absolute -right-2 -top-1.5 flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4 text-ink">
              {count}
            </span>
          )}
        </span>
        Cart
      </NavLink>

      <button
        type="button"
        onClick={onSearch}
        className={cn(base, "text-ink-soft")}
      >
        <SearchIcon className="size-6" />
        Search
      </button>

      <NavLink to={isAuthenticated ? "/profile" : "/login"} className={link}>
        <UserIcon />
        Account
      </NavLink>
    </nav>
  );
};

export default BottomNav