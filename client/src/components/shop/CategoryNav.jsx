import { Link, NavLink } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useCategories } from "../../hooks/useCategories.js";
import { cn } from "../../utils/cn.js";

// Underline tabs
const linkBase = "shrink-0 border-b-2 pb-2 pt-2.5 text-sm font-medium transition";
const idleClass = "border-transparent text-ink hover:text-brand";
const activeClass = "border-brand font-semibold text-brand";

const CategoryNav = ({ className }) => {
  const { user } = useAuth();
  const { data: categories = [] } = useCategories();

  const linkClass = ({ isActive }) =>
    cn(linkBase, isActive ? activeClass : idleClass);

  return (
    <nav aria-label="Categories" className={cn("border-b border-line bg-surface", className)}>
      <div className="mx-auto flex w-full max-w-7xl items-center overflow-x-auto px-3 [scrollbar-width:none] md:px-8 [&::-webkit-scrollbar]:hidden gap-6">
        {categories.map((c) => (
          <NavLink key={c._id} to={`/category/${c.slug}`} className={linkClass}>
            {c.name}
          </NavLink>
        ))}

        <div className="ml-auto flex shrink-0 items-center gap-6">
          <Link to="/shop?sale=true" className="shrink-0 rounded-lg bg-accent-soft px-3 py-1.5 text-sm font-semibold text-ink transition hover:bg-accent">
            % Deals
          </Link>

          {user?.role === "admin" && (
            <Link to="/admin/products" className={cn(linkBase, idleClass)}>
              Admin panel
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default CategoryNav;