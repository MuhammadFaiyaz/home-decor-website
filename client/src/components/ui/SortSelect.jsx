import { cn } from "../../utils/cn.js";
import { SORTS } from "../../hooks/useListingParams.js";

const SortSelect = ({ value, onChange, className }) => (
   <label
    className={cn(
      "relative flex h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-brand px-4 text-sm font-semibold text-brand focus-within:ring-2 focus-within:ring-brand/30",
      className,
    )}
  >
    <span className="pointer-events-none truncate">Sort: {SORTS[value]}</span>
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="pointer-events-none size-4 shrink-0"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
    <select value={value} onChange={(e)=> onChange(e.target.value)}  aria-label="Sort products"
      className="absolute inset-0 size-full cursor-pointer opacity-0"
    >
      {Object.entries(SORTS).map(([key, label]) => (
        <option key={key} value={key}>
          {label}
        </option>
      ))}
    </select>
  </label>
)
export default SortSelect;