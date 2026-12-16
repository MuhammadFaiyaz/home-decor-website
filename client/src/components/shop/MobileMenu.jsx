import { Link, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useCategories } from "../../hooks/useCategories.js";
import Button from "../ui/Button.jsx";
import Drawer from "../ui/Drawer.jsx";

const itemClass =
  "block rounded-xl px-3 py-3 text-base text-ink transition hover:bg-muted";

const MobileMenu = ({ open, onClose, onNavigate }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { data: categories = [] } = useCategories();
  const navigate = useNavigate();

  const handleLogout = () => {
    onNavigate();
    navigate("/", { replace: true });
    logout().catch(() => {});
  };

  return (
    <Drawer id="shop-menu" open={open} onClose={onClose} title="Menu">
      {isAuthenticated && (
        <div className="rounded-xl bg-muted p-3">
          <p className="truncate font-semibold text-ink">{user.name}</p>
          <p className="truncate text-sm text-ink-soft">{user.email}</p>
        </div>
      )}

      <nav aria-label="Menu" className="flex flex-col">
        <Link to="/shop" onClick={onNavigate} className={itemClass}>
          All products
        </Link>
        {categories.map((c) => (
          <Link
            key={c._id}
            to={`/category/${c.slug}`}
            onClick={onNavigate}
            className={itemClass}
          >
            {c.name}
          </Link>
        ))}
        <Link
          to="/shop?sale=true"
          onClick={onNavigate}
          className="mt-1 rounded-xl bg-accent px-3 py-3 text-base font-bold text-ink"
        >
          Deals
        </Link>
        <Link to="/track-order" onClick={onNavigate} className={itemClass}>
          Track order
        </Link>
      </nav>

      <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
        {isAuthenticated ? (
          <>
            <Link to="/profile" onClick={onNavigate} className={itemClass}>
              My profile
            </Link>
            <Link
              to="/profile/orders"
              onClick={onNavigate}
              className={itemClass}
            >
              My orders
            </Link>
            {user.role === "admin" && (
              <Link
                to="/admin/products"
                onClick={onNavigate}
                className={itemClass}
              >
                Admin panel
              </Link>
            )}
            <Button variant="secondary" onClick={handleLogout} fullWidth>
              Log out
            </Button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              onClick={onNavigate}
              className="inline-flex h-12 items-center justify-center rounded-full bg-brand font-semibold text-white hover:bg-brand-dark"
            >
              Sign in
            </Link>

            <Link
              to="/signup"
              onClick={onNavigate}
              className="inline-flex h-12 items-center justify-center rounded-full border-2 border-brand font-semibold text-brand hover:bg-brand-soft"
            >
              Create an account
            </Link>
          </>
        )}
      </div>
    </Drawer>
  );
};

export default MobileMenu;
