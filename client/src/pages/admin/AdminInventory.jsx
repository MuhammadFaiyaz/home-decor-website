import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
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
  "h-12 w-full rounded-lg border border-admin-line bg-surface px-4 text-base text-admin-text focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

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

const SummaryCard = ({ label, value, tone, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      "cursor-pointer rounded-xl border bg-surface p-4 text-left transition hover:shadow-md",
      active ? "border-brand ring-2 ring-brand/20" : "border-admin-line",
    )}
  >
    <p className="text-xs font-medium text-admin-soft">{label}</p>
    <p className={cn("mt-1 font-price text-3xl font-bold", tone)}>
      {value ?? "–"}
    </p>
  </button>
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

  return (
    <div className="flex flex-col gap-5">
      <title>Inventory | Admin</title>

      <h1 className="font-serif text-2xl font-semibold text-admin-ink md:text-3xl">
        Inventory
      </h1>

      <div className="grid grid-cols-3 gap-3">
        <SummaryCard
          label="Out of stock"
          value={summary?.out}
          tone="text-danger"
          active={view === "stock" && filter === "out"}
          onClick={() => updateParams({ view: "", filter: "out" })}
        />
        <SummaryCard
          label={`Low (${summary?.lowStockAt ?? 5} or fewer)`}
          value={summary?.low}
          tone="text-warning"
          active={view === "stock" && filter === "attention"}
          onClick={() => updateParams({ view: "", filter: "attention" })}
        />
        <SummaryCard
          label="Active products"
          value={summary?.active}
          tone="text-admin-ink"
          active={view === "stock" && filter === "all"}
          onClick={() => updateParams({ view: "", filter: "all" })}
        />
      </div>

      {/* View switch */}
      <div className="flex gap-2" role="group" aria-label="Inventory view">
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
              "cursor-pointer rounded-full border px-5 py-2 text-sm font-semibold transition",
              view === value
                ? "border-brand bg-brand text-white"
                : "border-admin-line bg-surface text-admin-text hover:border-brand",
            )}
          >
            {text}
          </button>
        ))}
      </div>

      {view === "stock" ? (
        <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
          <div>
            <label htmlFor="inv-search" className="sr-only">
              Search products
            </label>
            <input
              id="inv-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or SKU"
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="inv-filter" className="sr-only">
              Show
            </label>
            <select
              id="inv-filter"
              value={filter}
              onChange={(e) => updateParams({ filter: e.target.value })}
              className={fieldClass}
            >
              {FILTERS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full sm:w-64">
            <label htmlFor="inv-reason" className="sr-only">
              Reason
            </label>
            <select
              id="inv-reason"
              value={reason}
              onChange={(e) => updateParams({ reason: e.target.value })}
              className={fieldClass}
            >
              <option value="">All reasons</option>
              {Object.entries(REASON_LABEL).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </div>
          {product && (
            <button
              type="button"
              onClick={() => updateParams({ product: "" })}
              className="cursor-pointer rounded-full bg-brand-soft px-4 py-2 text-sm font-semibold text-brand hover:bg-brand-light"
            >
              {productName ?? "One product"} ✕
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
            <ul className="flex flex-col gap-3">
              {items.map((p) => (
                <li
                  key={p._id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-admin-line bg-surface p-3"
                >
                  <Thumb product={p} />
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="truncate font-medium text-admin-ink">
                      {p.name}
                    </p>
                    <p className="truncate text-xs text-admin-soft">
                      {p.category?.name ?? "No category"}
                      {p.sku ? ` · ${p.sku}` : ""}
                    </p>
                  </div>
                  <StockBadge stock={p.stock} />
                  {filter === "inactive" && (
                    <span className="rounded-full bg-admin-bg px-2.5 py-0.5 text-xs font-medium text-admin-soft">
                      Inactive
                    </span>
                  )}
                  <div className="flex gap-1">
                    <Button
                      size="xs"
                      shape="rounded"
                      onClick={() => setAdjusting(p)}
                    >
                      Adjust
                    </Button>
                    <button
                      type="button"
                      onClick={() =>
                        updateParams({ view: "history", product: p._id })
                      }
                      className="inline-flex h-10 cursor-pointer items-center rounded-lg px-3 text-sm font-medium text-brand hover:bg-brand-soft"
                    >
                      History
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <>
              {/* Phones: cards */}
              <ul className="flex flex-col gap-3 md:hidden">
                {items.map((m) => (
                  <MovementCard key={m._id} m={m} />
                ))}
              </ul>

              {/* Tablet and up: table */}
              <div className="hidden overflow-x-auto rounded-xl border border-admin-line bg-surface md:block">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Stock history</caption>
                  <thead className="bg-admin-bg text-xs font-medium text-admin-soft">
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
