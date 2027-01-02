import { Link, NavLink } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useCategories } from "../../hooks/useCategories.js";
import { cn } from "../../utils/cn.js";

const linkClass =
  "shrink-0 rounded-full px-3 py-2 text-sm font-medium text-white transition hover:bg-white/15";

const CategoryNav = ({ className }) => {
  const { user } = useAuth();
  const { data: categories = [] } = useCategories();

  return (
    <nav aria-label="Categories" className={cn("bg-brand", className)}>
      <div className="mx-auto flex w-full max-w-7xl items-center gap-1 overflow-x-auto px-3 py-1 [scrollbar-width:none] md:px-8 [&::-webkit-scrollbar]:hidden">
        {/* -ml-3 lines the first label up with the logo above */}
        <NavLink
          to="/shop"
          end
          className={({ isActive }) =>
            cn(linkClass, "-ml-3", isActive && "bg-white/20")
          }
        >
          All products
        </NavLink>

        {categories.map((c) => {
          return (<NavLink
            key={c._id}
            to={`/category/${c.slug}`}
            className={({ isActive }) =>
              cn(linkClass, isActive && "bg-white/20")
            }
          >
            {c.name}
          </NavLink>);
        })}

        <Link
          to="/shop?sale=true"
          className="ml-2 shrink-0 rounded-full bg-accent px-4 py-1.5 text-sm font-bold text-ink transition hover:bg-accent-dark"
        >
          Deals
        </Link>

        {user?.role === "admin" && (
          <Link to="/admin/products" className={cn(linkClass, "ml-auto")}>
            Admin panel
          </Link>
        )}
      </div>
    </nav>
  );
};

export default CategoryNav;