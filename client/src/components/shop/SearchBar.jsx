import { useNavigate, useSearchParams } from "react-router";
import { cn } from "../../utils/cn.js";
import { SearchIcon } from "../ui/icons.jsx";
import { useState } from "react";

const SearchBar = ({ className, autoFocus, onSearch }) => {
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
        placeholder="Search furniture, lighting and décor"
        className="h-12 w-full rounded-full border-2 border-brand bg-surface pl-5 pr-14 text-base text-ink placeholder:text-ink-soft focus:outline-none focus:ring-4 focus:ring-brand/15"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-dark"
      >
        <SearchIcon />
      </button>
    </form>
  );
};
export default SearchBar;
