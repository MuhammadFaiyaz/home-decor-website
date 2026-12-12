import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { cn } from "../../utils/cn.js";
import { SearchIcon } from "../ui/icons.jsx";

const SearchBar = ({ className, autoFocus, onSearch, compact = false }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [value, setValue] = useState(params.get("q") || "");

  const submit = (e) => {
    e.preventDefault();
    const q = value.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
    onSearch?.();
  };

  return (
    <form role="search" onSubmit={submit} className={cn("relative", className)}>
      <label htmlFor="site-search" className="sr-only">
        Search products
      </label>
      <input
        id="site-search"
        type="search"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={
          compact ? "Search in..." : "Search furniture, lighting and décor"
        }
        className={cn(
          "w-full bg-surface text-ink placeholder:text-ink-soft focus:outline-none rounded-md",
          compact
            ? "h-10  border border-brand pl-3 pr-12 text-sm focus:ring-2 focus:ring-brand/20"
            : "h-12 border-2 border-brand pl-5 pr-14 text-base focus:ring-4 focus:ring-brand/15",
        )}
      />
      <button
        type="submit"
        aria-label="Search"
        className={cn(
          "absolute flex items-center justify-center bg-brand text-white transition hover:bg-brand-dark",
          compact
            ? "inset-y-0 right-0 w-11 rounded-r-md"
            : "right-0 top-1/2 size-11 -translate-y-1/2 rounded-r-md",
        )}
      >
        <SearchIcon className={compact ? "size-4" : "size-5"} />
      </button>
    </form>
  );
};

export default SearchBar;
