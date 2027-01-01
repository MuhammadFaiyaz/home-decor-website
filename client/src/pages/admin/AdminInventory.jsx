import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import {
  AlertTriangle,
  ChevronDown,
  History,
  Package,
  PackageX,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { StockBadge } from "../../components/admin/ProductBadges.jsx";
import StockAdjustDialog from "../../components/admin/StockAdjustDialog.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Button from "../../components/ui/Button.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import { useDebounce } from "../../hooks/useDebounce.js";
import {
  useInventoryList,
  useInventorySummary,
  useStockHistory,
} from "../../hooks/useInventory.js";
import { cn } from "../../utils/cn.js";
import { resized } from "../../utils/imageUrl.js";
import { REASON_LABEL } from "../../utils/inventory.js";
import { formatDate } from "../../utils/order.js";

const LIMIT = 20;

const fieldClass =
  "h-10 w-full rounded-[10px] border border-admin-line bg-[#f8fafd] text-sm text-admin-ink transition-colors hover:border-brand/40 focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20";

const selectClass = `${fieldClass} cursor-pointer appearance-none pl-3 pr-9 font-medium`;

const toolbarClass =
  "flex flex-col gap-2 rounded-xl border border-admin-line bg-surface p-2 shadow-xs sm:flex-row sm:items-center";

const tableWrap =
  "overflow-x-auto rounded-xl border border-admin-line bg-surface";

const theadClass =
  "bg-brand text-xs font-semibold uppercase tracking-wider text-white";

const Chevron = () => (
  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-admin-soft" />
);

const FILTERS = [
  { value: "attention", label: "Needs attention" },
  { value: "out", label: "Out of stock" },
  { value: "all", label: "All products" },
  { value: "inactive", label: "Inactive products" },
];

const Skeleton = () => (
  <div className="flex flex-col gap-3" aria-busy="true">
    {Array.from({ length: 5 }, (_, i) => (
      <div
        key={i}
        className="h-16 animate-pulse rounded-xl bg-admin-line/60 motion-reduce:animate-none"
      />
    ))}
  </div>
);

const Empty = ({ title, text }) => (
  <div className="rounded-xl border border-dashed border-admin-line bg-surface p-10 text-center">
    <p className="font-medium text-admin-ink">{title}</p>
    <p className="mt-1 text-sm text-admin-soft">{text}</p>
  </div>
);

const Thumb = ({ product }) => {
  const image = product.images?.[0];
  return image ? (
    <img
      src={resized(image.url, 120)}
      alt=""
      width="48"
      height="48"
      loading="lazy"
      className="size-12 shrink-0 rounded-lg bg-admin-bg object-cover"
    />
  ) : (
    <div
      aria-hidden="true"
      className="size-12 shrink-0 rounded-lg bg-admin-bg"
    />
  );
};

const SummaryCard = ({
  label,
  value,
  tone,
  icon: Icon,
  iconClass,
  active,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      "flex cursor-pointer items-center gap-3 rounded-xl border bg-surface p-3 text-left shadow-xs transition hover:shadow-md md:p-4",
      active ? "border-brand ring-2 ring-brand/20" : "border-admin-line",
    )}
  >
    <span
      className={cn(
        "hidden size-11 shrink-0 place-items-center rounded-[10px] sm:grid",
        iconClass,
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </span>
    <span className="min-w-0">
      <span className="block text-xs font-medium text-admin-soft">{label}</span>
      <span className={cn("block font-price text-2xl font-bold", tone)}>
        {value ?? "–"}
      </span>
    </span>
  </button>
);

// bar: full-width footer on phone cards. Otherwise buttons for the table.
const StockActions = ({ product, onAdjust, onHistory, bar = false }) => {
  const button = (tone) =>
    cn(
      "inline-flex cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold transition",
      bar
        ? "min-h-11 flex-1"
        : "h-9 rounded-lg border border-admin-line px-2.5",
      tone,
    );

  return (
    <div
      className={
        bar
          ? "flex divide-x divide-admin-line border-t border-admin-line"
          : "flex justify-end gap-1.5"
      }
    >
      <button
        type="button"
        onClick={() => onAdjust(product)}
        aria-label={`Adjust stock of ${product.name}`}
        className={button("text-brand hover:bg-brand-soft")}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Adjust
      </button>
      <button
        type="button"
        onClick={() => onHistory(product)}
        aria-label={`Stock history of ${product.name}`}
        className={button("text-admin-text hover:bg-admin-bg")}
      >
        <History className="size-4" aria-hidden="true" />
        History
      </button>
    </div>
  );
};

const ProductInfo = ({ product, inactive }) => (
  <div className="flex min-w-0 items-center gap-3">
    <Thumb product={product} />
    <div className="min-w-0">
      <p className="truncate font-medium text-admin-ink">{product.name}</p>
      <p className="truncate text-xs text-admin-soft">
        {product.category?.name ?? "No category"}
        {product.sku ? ` · ${product.sku}` : ""}
        {inactive ? " · Inactive" : ""}
      </p>
    </div>
  </div>
);

const AdminInventory = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Everything lives in the URL: Back button and shared links just work
  const view = searchParams.get("view") === "history" ? "history" : "stock";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const filter = FILTERS.some((f) => f.value === searchParams.get("filter"))
    ? searchParams.get("filter")
    : "all";
  const q = searchParams.get("q") || "";
  const reason = searchParams.get("reason") || "";
  const product = searchParams.get("product") || "";

  const updateParams = (changes, { resetPage = true } = {}) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([key, value]) =>
          value ? next.set(key, value) : next.delete(key),
        );
        if (resetPage) next.delete("page");
        return next;
      },
      { replace: true },
    );
  };

  const [search, setSearch] = useState(q);
  const debouncedSearch = useDebounce(search.trim());
  useEffect(() => {
    if (debouncedSearch !== q) updateParams({ q: debouncedSearch });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const [adjusting, setAdjusting] = useState(null);

  const { data: summary } = useInventorySummary();
  const stock = useInventoryList({
    page,
    limit: LIMIT,
    filter,
    ...(q && { q }),
  });
  const history = useStockHistory({
    page,
    limit: LIMIT,
    ...(reason && { reason }),
    ...(product && { product }),
  });

  // Only the visible view asks the server (the other query still gets cached)
  const current = view === "stock" ? stock : history;
  const items =
    view === "stock" ? stock.data?.products : history.data?.movements;
  const meta = current.data?.meta;
  const productName = history.data?.movements?.[0]?.product?.name;

  const showHistory = (p) => updateParams({ view: "history", product: p._id });
  const filtering = Boolean(q || filter !== "all");

  return (
    <div className="flex flex-col gap-5">
      <title>Inventory | Admin</title>

      <h1 className="font-serif text-2xl font-semibold text-admin-ink md:text-3xl">
        Inventory
      </h1>

      <div className="grid grid-cols-3 gap-3">
        <SummaryCard
          icon={PackageX}
          iconClass="bg-danger-soft text-danger"
          label="Out of stock"
          value={summary?.out}
          tone="text-danger"
          active={view === "stock" && filter === "out"}
          onClick={() => updateParams({ view: "", filter: "out" })}
        />
        <SummaryCard
          icon={AlertTriangle}
          iconClass="bg-warning-soft text-warning"
          label={`Low (${summary?.lowStockAt ?? 5} or fewer)`}
          value={summary?.low}
          tone="text-warning"
          active={view === "stock" && filter === "attention"}
          onClick={() => updateParams({ view: "", filter: "attention" })}
        />
        <SummaryCard
          icon={Package}
          iconClass="bg-brand-soft text-brand"
          label="Active products"
          value={summary?.active}
          tone="text-admin-ink"
          active={view === "stock" && filter === "all"}
          onClick={() => updateParams({ view: "", filter: "all" })}
        />
      </div>

      {/* View switch */}
      <div
        className="flex w-fit gap-1 rounded-xl border border-admin-line bg-surface p-1"
        role="group"
        aria-label="Inventory view"
      >
        {[
          ["stock", "Stock"],
          ["history", "History"],
        ].map(([value, text]) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() =>
              updateParams({
                view: value === "history" ? "history" : "",
                page: "",
              })
            }
            className={cn(
              "cursor-pointer rounded-[10px] px-5 py-1.5 text-sm font-semibold transition",
              view === value
                ? "bg-brand text-white"
                : "text-admin-text hover:bg-admin-bg",
            )}
          >
            {text}
          </button>
        ))}
      </div>

      {view === "stock" ? (
        <div className={toolbarClass}>
          <div className="relative sm:flex-1">
            <label htmlFor="inv-search" className="sr-only">
              Search products
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-admin-soft" />
            <input
              id="inv-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or SKU"
              className={`${fieldClass} pl-9 pr-3`}
            />
          </div>

          <div className="relative sm:w-52">
            <label htmlFor="inv-filter" className="sr-only">
              Show
            </label>
            <select
              id="inv-filter"
              value={filter}
              onChange={(e) => updateParams({ filter: e.target.value })}
              className={selectClass}
            >
              {FILTERS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
            <Chevron />
          </div>

          {filtering && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                updateParams({ q: "", filter: "" });
              }}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold text-danger transition-colors hover:bg-danger-soft"
            >
              <X className="size-4" />
              Clear
            </button>
          )}
        </div>
      ) : (
        <div className={toolbarClass}>
          <div className="relative sm:w-64">
            <label htmlFor="inv-reason" className="sr-only">
              Reason
            </label>
            <select
              id="inv-reason"
              value={reason}
              onChange={(e) => updateParams({ reason: e.target.value })}
              className={selectClass}
            >
              <option value="">All reasons</option>
              {Object.entries(REASON_LABEL).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
            <Chevron />
          </div>
          {product && (
            <button
              type="button"
              onClick={() => updateParams({ product: "" })}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-brand-soft px-3 text-sm font-semibold text-brand hover:bg-brand-light"
            >
              {productName ?? "One product"}
              <X className="size-4" />
            </button>
          )}
        </div>
      )}

      {current.isPending ? (
        <Skeleton />
      ) : current.isError && !current.data ? (
        <Alert variant="error" title="Could not load inventory">
          <Button variant="ghost" onClick={() => current.refetch()}>
            Try again
          </Button>
        </Alert>
      ) : items.length === 0 ? (
        view === "stock" ? (
          <Empty
            title={
              q
                ? "No products match this search"
                : filter === "inactive"
                  ? "No inactive products"
                  : "Nothing needs attention"
            }
            text={
              q
                ? "Try a different name or SKU."
                : filter === "inactive"
                  ? "Products you deactivate will be listed here."
                  : "Every active product has enough stock."
            }
          />
        ) : (
          <Empty
            title="No stock changes yet"
            text="Every change to stock will be listed here."
          />
        )
      ) : (
        <div
          aria-busy={current.isFetching}
          className={cn(
            "transition-opacity",
            current.isPlaceholderData && "opacity-60",
          )}
        >
          {view === "stock" ? (
            <>
              {/* Phones: cards */}
              <ul className="flex flex-col gap-3 md:hidden">
                {items.map((p) => (
                  <li
                    key={p._id}
                    className="overflow-hidden rounded-xl border border-admin-line bg-surface"
                  >
                    <div className="flex items-start justify-between gap-3 p-3">
                      <ProductInfo
                        product={p}
                        inactive={filter === "inactive"}
                      />
                      <StockBadge stock={p.stock} />
                    </div>
                    <StockActions
                      bar
                      product={p}
                      onAdjust={setAdjusting}
                      onHistory={showHistory}
                    />
                  </li>
                ))}
              </ul>

              {/* Tablet and up: table */}
              <div className={cn("hidden md:block", tableWrap)}>
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Stock levels</caption>
                  <thead className={theadClass}>
                    <tr>
                      <th scope="col" className="w-1/2 py-3 pl-3 pr-2">
                        Product
                      </th>
                      <th scope="col" className="w-1/2 px-2 py-3">
                        Stock
                      </th>
                      <th
                        scope="col"
                        className="w-px py-3 pl-2 pr-3 text-right"
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((p) => (
                      <tr key={p._id} className="border-t border-admin-line">
                        <td className="max-w-0 py-2.5 pl-3 pr-2">
                          <ProductInfo
                            product={p}
                            inactive={filter === "inactive"}
                          />
                        </td>
                        <td className="whitespace-nowrap px-2 py-2.5">
                          <StockBadge stock={p.stock} />
                        </td>
                        <td className="py-2.5 pl-2 pr-3">
                          <StockActions
                            product={p}
                            onAdjust={setAdjusting}
                            onHistory={showHistory}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              {/* Phones: cards */}
              <ul className="flex flex-col gap-3 md:hidden">
                {items.map((m) => (
                  <MovementCard key={m._id} m={m} />
                ))}
              </ul>

              {/* Tablet and up: table */}
              <div className={cn("hidden md:block", tableWrap)}>
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Stock history</caption>
                  <thead className={theadClass}>
                    <tr>
                      <th scope="col" className="px-4 py-3">
                        When
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Product
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Change
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Stock
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Reason
                      </th>
                      <th scope="col" className="px-4 py-3">
                        By
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {items.map((m) => (
                      <tr
                        key={m._id}
                        className="border-t border-admin-line align-top"
                      >
                        <td className="whitespace-nowrap px-4 py-3 text-admin-soft">
                          {formatDate(m.createdAt)}
                        </td>
                        <td className="px-4 py-3 font-medium text-admin-ink">
                          {m.product?.name ?? m.productName ?? (
                            <span className="text-admin-soft">
                              Deleted product
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Change value={m.change} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {m.before} → {m.after}
                        </td>
                        <td className="px-4 py-3">
                          {REASON_LABEL[m.reason] ?? m.reason}
                          {m.orderNumber && (
                            <p className="font-price text-xs text-admin-soft">
                              {m.orderNumber}
                            </p>
                          )}
                          {m.note && (
                            <p className="text-xs text-admin-soft">{m.note}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-admin-soft">
                          {actor(m)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {meta && (
        <Pagination
          page={page}
          totalPages={meta.totalPages}
          total={meta.total}
          limit={LIMIT}
          onPageChange={(p) =>
            updateParams({ page: String(p) }, { resetPage: false })
          }
        />
      )}

      <StockAdjustDialog
        key={adjusting?._id ?? "none"}
        product={adjusting}
        onClose={() => setAdjusting(null)}
      />
    </div>
  );
};

// A shopper's order is not an admin action, so it is not shown under a name
const actor = (m) =>
  m.reason === "order_placed" ? "Shopper" : (m.by?.name ?? "System");

const Change = ({ value }) => (
  <span
    className={cn(
      "font-price font-bold",
      value > 0 ? "text-success" : "text-danger",
    )}
  >
    {value > 0 ? "+" : ""}
    {value}
  </span>
);

const MovementCard = ({ m }) => (
  <li className="rounded-xl border border-admin-line bg-surface p-3">
    <div className="flex items-start justify-between gap-2">
      <p className="min-w-0 font-medium text-admin-ink">
        {m.product?.name ?? m.productName ?? (
          <span className="text-admin-soft">Deleted product</span>
        )}
      </p>
      <Change value={m.change} />
    </div>
    <p className="text-sm text-admin-text">
      {REASON_LABEL[m.reason] ?? m.reason} · {m.before} → {m.after}
    </p>
    {m.orderNumber && (
      <p className="font-price text-xs text-admin-soft">{m.orderNumber}</p>
    )}
    {m.note && <p className="text-xs text-admin-soft">{m.note}</p>}
    <p className="mt-1 text-xs text-admin-soft">
      {formatDate(m.createdAt)} · {actor(m)}
    </p>
  </li>
);

export default AdminInventory;
