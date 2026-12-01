import { Link } from "react-router";
import { cn } from "../../utils/cn.js";
import { pageWindow } from "../../utils/pagination.js";

const base =
  "grid min-h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-semibold transition";

const PageNumbers = ({ page, totalPages, hrefFor }) => {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="mt-6 flex flex-wrap items-center justify-center gap-1"
    >
      {page > 1 && (
        <Link
          to={{ search: hrefFor(page - 1) }}
          className={cn(base, "text-ink hover:bg-surface")}
        >
          Previous
        </Link>
      )}

      {pageWindow(page, totalPages).map((item, index) =>
        item === "gap" ? (
          <span
            key={`gap-${index}`}
            aria-hidden="true"
            className="px-1 text-ink-soft"
          >
            …
          </span>
        ) : (
          <Link
            key={item}
            to={{ search: hrefFor(item) }}
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
            className={cn(
              base,
              item === page
                ? "bg-accent text-ink"
                : "text-ink hover:bg-surface",
            )}
          >
            {item}
          </Link>
        ),
      )}

      {page < totalPages && (
        <Link
          to={{ search: hrefFor(page + 1) }}
          className={cn(base, "text-ink hover:bg-surface")}
        >
          Next
        </Link>
      )}
    </nav>
  );
};
export default PageNumbers;
