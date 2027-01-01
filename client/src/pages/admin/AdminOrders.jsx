import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Eye, Phone, Search, X } from "lucide-react";
import OrderStatusBadge from "../../components/orders/OrderStatusBadge.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Button from "../../components/ui/Button.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import {
  useAdminOrders,
  useAdminOrderStats,
} from "../../hooks/useAdminOrders.js";
import { useDebounce } from "../../hooks/useDebounce.js";
import { cn } from "../../utils/cn.js";
import { formatPrice } from "../../utils/money.js";
import { formatDate, STATUS_TABS } from "../../utils/order.js";

const LIMIT = 20;

const fieldClass =
  "h-10 w-full rounded-[10px] border border-admin-line bg-[#f8fafd] px-3 text-sm text-admin-ink transition-colors hover:border-brand/40 focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20";

const dateBoxClass =
  "flex h-10 items-center gap-2 rounded-[10px] border border-admin-line bg-[#f8fafd] px-3 text-xs font-semibold uppercase tracking-wider text-admin-soft transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20";
const dateInputClass =
  "min-w-0 flex-1 bg-transparent text-sm font-medium normal-case tracking-normal text-admin-ink focus:outline-none";

const NoteTag = ({ count }) =>
  count > 0 ? (
    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-warning">
      {count} {count === 1 ? "note" : "notes"}
    </span>
  ) : null;

const ListSkeleton = () => (
  <div className="flex flex-col gap-3" aria-busy="true">
    {Array.from({ length: 5 }, (_, i) => (
      <div
        key={i}
        className="h-20 animate-pulse rounded-xl bg-admin-line/60 motion-reduce:animate-none"
      />
    ))}
  </div>
);

const AdminOrders = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters and page live in the URL: Back button and shared links just work
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const status = searchParams.get("status") || "";
  const q = searchParams.get("q") || "";
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";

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

  const params = {
    page,
    limit: LIMIT,
    ...(status && { status }),
    ...(q && { q }),
    ...(from && { from }),
    ...(to && { to }),
  };
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } =
    useAdminOrders(params);
  const { data: stats } = useAdminOrderStats();

  const orders = data?.orders ?? [];
  const meta = data?.meta;
  const filtering = Boolean(status || q || from || to);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-semibold text-admin-ink md:text-3xl">
          Orders
        </h1>
        {stats?.counts.pending > 0 && (
          <p className="rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-warning">
            {stats.counts.pending} to confirm by phone
          </p>
        )}
      </div>

      {/* Status tabs with counts */}
           {/* Status tabs with counts: equal columns on phones, no scrolling */}
      <nav
        aria-label="Filter by status"
        className="grid grid-cols-5 gap-1 rounded-xl border border-admin-line bg-surface p-1 shadow-xs sm:flex sm:w-fit"
      >
        {STATUS_TABS.map((tab) => {
          const count = stats
            ? tab.value
              ? stats.counts[tab.value]
              : stats.all
            : null;
          const active = tab.value === status;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={active}
              onClick={() => updateParams({ status: tab.value })}
              className={cn(
                "flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-[10px] py-2 text-[11px] font-semibold transition sm:flex-row sm:gap-2 sm:px-4 sm:py-1.5 sm:text-sm",
                active
                  ? "bg-brand text-white"
                  : "text-admin-text hover:bg-admin-bg",
              )}
            >
              {tab.label}
              {count !== null && (
                <span
                  className={cn(
                    "order-first text-base font-bold leading-none sm:order-none sm:rounded-full sm:px-1.5 sm:text-xs sm:leading-4",
                    active ? "sm:bg-white/20" : "sm:bg-admin-bg",
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Search and dates */}
      <div className="grid gap-2 rounded-xl border border-admin-line bg-surface p-2 shadow-xs sm:grid-cols-2 lg:flex lg:items-center">
        <div className="relative sm:col-span-2 lg:flex-1">
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-admin-soft" />
          <input
            id="order-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order number, name or phone"
            className="h-10 w-full rounded-[10px] border border-admin-line bg-[#f8fafd] pl-9 pr-3 text-sm text-admin-ink transition-colors hover:border-brand/40 focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
        <label className={dateBoxClass}>
          From
          <input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => updateParams({ from: e.target.value })}
            className={dateInputClass}
          />
        </label>
        <label className={dateBoxClass}>
          To
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => updateParams({ to: e.target.value })}
            className={dateInputClass}
          />
        </label>
        {filtering && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              updateParams({ status: "", q: "", from: "", to: "" });
            }}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold text-danger transition-colors hover:bg-danger-soft sm:col-span-2"
          >
            <X className="size-4" />
            Clear
          </button>
        )}
      </div>

      {isPending ? (
        <ListSkeleton />
      ) : isError && !data ? (
        <Alert variant="error" title="Could not load orders">
          <Button variant="ghost" onClick={() => refetch()}>
            Try again
          </Button>
        </Alert>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-admin-line bg-surface p-10 text-center">
          <p className="font-medium text-admin-ink">
            {filtering ? "No orders match these filters" : "No orders yet"}
          </p>
          <p className="mt-1 text-sm text-admin-soft">
            {filtering
              ? "Try a different search, date range or status."
              : "New orders will appear here."}
          </p>
        </div>
      ) : (
        <div
          aria-busy={isFetching}
          className={isPlaceholderData ? "opacity-60 transition-opacity" : ""}
        >
          {/* Phones: cards */}
          <ul className="flex flex-col gap-3 md:hidden">
            {orders.map((o) => (
              <li
                key={o._id}
                className={cn(
                  "overflow-hidden rounded-xl border border-admin-line bg-surface",
                  o.status === "pending" && "border-l-4 border-l-accent",
                )}
              >
                <Link to={`/admin/orders/${o._id}`} className="block p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-price font-semibold text-admin-ink">
                        {o.orderNumber}
                      </p>
                      <p className="text-xs text-admin-soft">
                        {formatDate(o.createdAt)}
                      </p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <p className="mt-2 font-medium text-admin-ink">
                    {o.customer.name}
                  </p>
                  <p className="text-sm text-admin-soft">
                    {o.customer.phone} · {o.shippingAddress.district}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <NoteTag count={o.noteCount} />
                    <span className="ml-auto font-price font-bold text-admin-ink">
                      {formatPrice(o.total)}
                    </span>
                  </div>
                </Link>
                <div className="flex divide-x divide-admin-line border-t border-admin-line">
                  <a
                    href={`tel:${o.customer.phone}`}
                    className="flex min-h-11 flex-1 items-center justify-center gap-1.5 text-xs font-semibold text-success hover:bg-success-soft"
                  >
                    <Phone className="size-4" aria-hidden="true" />
                    Call
                  </a>
                  <Link
                    to={`/admin/orders/${o._id}`}
                    className="flex min-h-11 flex-1 items-center justify-center gap-1.5 text-xs font-semibold text-brand hover:bg-brand-soft"
                  >
                    <Eye className="size-4" aria-hidden="true" />
                    Open
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {/* Tablet and up: table */}
          <div className="hidden overflow-x-auto rounded-xl border border-admin-line bg-surface md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Orders</caption>
              <thead className="bg-brand text-xs font-semibold uppercase tracking-wider text-white">
                <tr>
                  <th scope="col" className="w-px py-3 pl-3 pr-2">
                    Order
                  </th>
                  <th scope="col" className="w-1/2 px-2 py-3">
                    Customer
                  </th>
                  <th scope="col" className="hidden px-2 py-3 lg:table-cell">
                    District
                  </th>
                  <th scope="col" className="px-2 py-3">
                    Total
                  </th>
                  <th scope="col" className="w-1/2 px-2 py-3">
                    Status
                  </th>
                  <th scope="col" className="w-px py-3 pl-2 pr-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o._id}
                    className={cn(
                      "border-t border-admin-line",
                      o.status === "pending" && "bg-accent-soft/40",
                    )}
                  >
                    <td className="whitespace-nowrap py-2.5 pl-3 pr-2">
                      <p className="font-price font-semibold text-admin-ink">
                        {o.orderNumber}
                      </p>
                      <p className="text-xs text-admin-soft">
                        {formatDate(o.createdAt)}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5">
                      <p className="font-medium text-admin-ink">{o.customer.name}</p>
                      <a
                        href={`tel:${o.customer.phone}`}
                        className="text-xs text-brand hover:underline"
                      >
                        {o.customer.phone}
                      </a>
                    </td>
                    <td className="hidden whitespace-nowrap px-2 py-2.5 lg:table-cell">
                      {o.shippingAddress.district}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5 font-price font-semibold text-admin-ink">
                      {formatPrice(o.total)}
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <OrderStatusBadge status={o.status} />
                        <NoteTag count={o.noteCount} />
                      </div>
                    </td>
                    <td className="py-2.5 pl-2 pr-3 text-right">
                      <Link
                        to={`/admin/orders/${o._id}`}
                        aria-label={`Open order ${o.orderNumber}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-admin-line px-2.5 text-xs font-semibold text-brand hover:bg-brand-soft"
                      >
                        <Eye className="size-4" aria-hidden="true" />
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
    </div>
  );
};

export default AdminOrders;