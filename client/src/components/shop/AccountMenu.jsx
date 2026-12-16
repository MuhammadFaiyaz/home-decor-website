import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { cn } from "../../utils/cn.js";

const item =
  "block w-full rounded-lg px-3 py-2 text-left text-sm text-ink transition hover:bg-muted";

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
        className="flex items-center gap-2 rounded-xl px-2 py-1 text-left text-sm leading-tight hover:text-brand"
      >
        <span>
          <span className="block font-semibold text-ink">
            {isAuthenticated ? `Hi, ${user.name.split(" ")[0]}` : "Sign in"}
          </span>
          <span className="block text-ink-soft">Account</span>
        </span>
        <svg
          className={cn(
            "size-4 text-ink-soft transition",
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

      {open && (
        <div
          id="account-menu"
          className="absolute right-0 top-full z-40 mt-2 w-60 rounded-xl border border-line bg-surface p-1.5 shadow-lg"
        >
          {isAuthenticated ? (
            <>
              <div className="border-b border-line px-3 pb-2 pt-1.5">
                <p className="truncate text-sm font-semibold text-ink">
                  {user.name}
                </p>
                <p className="truncate text-xs text-ink-soft">{user.email}</p>
              </div>
              <div className="mt-1.5 flex flex-col">
                <Link to="/profile" onClick={close} className={item}>
                  My profile
                </Link>
                <Link to="/profile/orders" onClick={close} className={item}>
                  My orders
                </Link>
                <Link to="/track-order" onClick={close} className={item}>
                  Track an order
                </Link>
                {user.role === "admin" && (
                  <Link to="/admin/products" onClick={close} className={item}>
                    Admin panel
                  </Link>
                )}
              </div>
              <div className="mt-1.5 border-t border-line pt-1.5">
                <button type="button" onClick={handleLogout} className={item}>
                  Log out
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col">
                <Link to="/login" onClick={close} className={item}>
                  Sign in
                </Link>
                <Link to="/signup" onClick={close} className={item}>
                  Create an account
                </Link>
              </div>
              <div className="mt-1.5 border-t border-line pt-1.5">
                <Link to="/track-order" onClick={close} className={item}>
                  Track an order
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AccountMenu;
