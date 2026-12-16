import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { cn } from "../../utils/cn.js";

// Small line icons, local to this menu
const Icon = ({ children }) => (
  <svg
    className="size-[18px]"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const ICONS = {
  profile: (
    <Icon>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </Icon>
  ),
  orders: (
    <Icon>
      <path d="M4 7.5L12 3l8 4.5v9L12 21l-8-4.5z" />
      <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
    </Icon>
  ),
  track: (
    <Icon>
      <path d="M2.5 6.5h11v9h-11z" />
      <path d="M13.5 9.5h4l3 3v3h-7z" />
      <circle cx="7" cy="17.5" r="1.6" />
      <circle cx="17" cy="17.5" r="1.6" />
    </Icon>
  ),
  admin: (
    <Icon>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </Icon>
  ),
  logout: (
    <Icon>
      <path d="M9 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H9" />
      <path d="M16 8l4 4-4 4M20 12H9" />
    </Icon>
  ),
};

// One menu row: icon tile, label and an arrow that slides in on hover
const rowBase =
  "group/row flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm font-medium text-ink transition-colors duration-200 hover:bg-brand-tint hover:text-brand focus-visible:bg-brand-tint focus-visible:text-brand focus-visible:outline-none motion-reduce:transition-none";

const Tile = ({ icon, danger }) => (
  <span
    className={cn(
      "grid size-8 shrink-0 place-items-center rounded-lg transition-colors duration-200 motion-reduce:transition-none",
      danger
        ? "bg-danger-soft text-danger group-hover/row:bg-danger group-hover/row:text-white"
        : "bg-brand-soft text-brand group-hover/row:bg-brand group-hover/row:text-white",
    )}
  >
    {ICONS[icon]}
  </span>
);

const Arrow = () => (
  <svg
    className="ml-auto size-4 -translate-x-1 text-brand opacity-0 transition duration-200 group-hover/row:translate-x-0 group-hover/row:opacity-100 group-focus-visible/row:translate-x-0 group-focus-visible/row:opacity-100 motion-reduce:transition-none"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M9 6l6 6-6 6" />
  </svg>
);

const MenuLink = ({ to, icon, onClick, children }) => (
  <Link to={to} onClick={onClick} className={rowBase}>
    <Tile icon={icon} />
    {children}
    <Arrow />
  </Link>
);

const AccountMenu = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);

  // Outside click and Escape close the menu
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  const handleLogout = () => {
    close();
    navigate("/", { replace: true });
    logout().catch(() => {});
  };

  const firstName = isAuthenticated ? user.name.split(" ")[0] : "";
  const initial = isAuthenticated ? user.name.trim().charAt(0).toUpperCase() : "";

  return (
    <div
      ref={wrapRef}
      className="relative hidden lg:block"
      // Tabbing out of the menu closes it
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="account-menu"
        className={cn(
          "flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 text-left text-sm leading-tight transition-colors duration-200 hover:bg-muted motion-reduce:transition-none",
          open && "bg-muted",
        )}
      >
        <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-brand">
          {isAuthenticated ? (
            <span className="font-serif text-base font-semibold">{initial}</span>
          ) : (
            ICONS.profile
          )}
        </span>
        <span>
          <span className="block font-semibold text-ink">
            {isAuthenticated ? `Hi, ${firstName}` : "Sign in"}
          </span>
          <span className="block text-xs text-ink-soft">Account</span>
        </span>
        <svg
          className={cn(
            "size-4 text-ink-soft transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-180",
          )}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {/* Always mounted so it can fade; "invisible" also removes it from tab order */}
      <div
        id="account-menu"
        className={cn(
          "absolute right-0 top-full z-40 mt-3 w-72 origin-top-right rounded-2xl border border-line bg-surface shadow-xl shadow-brand-navy/15 transition duration-200 ease-out motion-reduce:transition-none",
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-1 scale-95 opacity-0",
        )}
      >
        {/* Little pointer towards the button */}
        <span
          aria-hidden="true"
          className="absolute -top-1.5 right-10 size-3 rotate-45 rounded-[2px] bg-brand-navy"
        />

        <div className="overflow-hidden rounded-2xl">
          {/* Brand header */}
          <div className="bg-linear-to-br from-brand-navy via-brand-deep to-brand px-4 py-4 text-white">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent font-serif text-lg font-semibold text-ink">
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-serif text-lg leading-tight">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-white/75">{user.email}</p>
                </div>
              </div>
            ) : (
              <div>
                <p className="font-serif text-lg leading-tight">
                  Welcome to PURON
                </p>
                <p className="mt-0.5 text-xs text-white/75">
                  Sign in to see your orders and check out faster.
                </p>
              </div>
            )}
          </div>

          <div className="p-2">
            {isAuthenticated ? (
              <nav aria-label="Account" className="flex flex-col gap-0.5">
                <MenuLink to="/profile" icon="profile" onClick={close}>
                  My profile
                </MenuLink>
                <MenuLink to="/profile/orders" icon="orders" onClick={close}>
                  My orders
                </MenuLink>
                <MenuLink to="/track-order" icon="track" onClick={close}>
                  Track an order
                </MenuLink>
                {user.role === "admin" && (
                  <MenuLink to="/admin/products" icon="admin" onClick={close}>
                    Admin panel
                  </MenuLink>
                )}
              </nav>
            ) : (
              <nav aria-label="Account" className="flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2 px-0.5 pt-0.5">
                  <Link
                    to="/login"
                    onClick={close}
                    className="inline-flex h-10 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={close}
                    className="inline-flex h-10 items-center justify-center rounded-full border-2 border-brand text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
                  >
                    Create account
                  </Link>
                </div>
                <div className="border-t border-line pt-1.5">
                  <MenuLink to="/track-order" icon="track" onClick={close}>
                    Track an order
                  </MenuLink>
                </div>
              </nav>
            )}

            {isAuthenticated && (
              <div className="mt-1.5 border-t border-line pt-1.5">
                <button
                  type="button"
                  onClick={handleLogout}
                  className={cn(
                    rowBase,
                    "hover:bg-danger-soft hover:text-danger focus-visible:bg-danger-soft focus-visible:text-danger",
                  )}
                >
                  <Tile icon="logout" danger />
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountMenu;