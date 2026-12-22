import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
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
  "h-12 w-full rounded-lg border border-admin-line bg-surface px-4 text-base text-admin-text focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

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
      <nav
        aria-label="Filter by status"
        className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 md:mx-0 md:px-0"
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
                "flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition",
                active
                  ? "border-brand bg-brand text-white"
                  : "border-admin-line bg-surface text-admin-text hover:border-brand",
              )}
            >
              {tab.label}
              {count !== null && (
                <span
                  className={cn(
                    "rounded-full px-1.5 text-xs",
                    active ? "bg-white/20" : "bg-admin-bg",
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
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_11rem_11rem]">
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <input
            id="order-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order number, name or phone"
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="order-from"
            className="mb-1 block text-xs text-admin-soft"
          >
            From
          </label>
          <input
            id="order-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => updateParams({ from: e.target.value })}
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="order-to"
            className="mb-1 block text-xs text-admin-soft"
          >
            To
          </label>
          <input
            id="order-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => updateParams({ to: e.target.value })}
            className={fieldClass}
          />
        </div>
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
                  "rounded-xl border border-admin-line bg-surface p-3",
                  o.status === "pending" && "border-l-4 border-l-accent",
                )}
              >
                <Link to={`/admin/orders/${o._id}`} className="block">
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
              </li>
            ))}
          </ul>

                    {/* Tablet and up: table */}
          <div className="hidden overflow-x-auto rounded-xl border border-admin-line bg-surface md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Orders</caption>
              <thead className="bg-admin-bg text-xs font-medium text-admin-soft">
                <tr>
                  <th scope="col" className="px-4 py-3">Order</th>
                  <th scope="col" className="px-4 py-3">Customer</th>
                  <th scope="col" className="hidden px-4 py-3 lg:table-cell">District</th>
                  <th scope="col" className="px-4 py-3">Total</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Open</span>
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
                    <td className="px-4 py-3">
                      <p className="font-price font-semibold text-admin-ink">
                        {o.orderNumber}
                      </p>
                      <p className="text-xs text-admin-soft">
                        {formatDate(o.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-admin-ink">{o.customer.name}</p>
                      <a
                        href={`tel:${o.customer.phone}`}
                        className="text-xs text-brand hover:underline"
                      >
                        {o.customer.phone}
                      </a>
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      {o.shippingAddress.district}
                    </td>
                    <td className="px-4 py-3 font-price font-semibold text-admin-ink">
                      {formatPrice(o.total)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <OrderStatusBadge status={o.status} />
                        <NoteTag count={o.noteCount} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/orders/${o._id}`}
                        className="inline-flex min-h-11 items-center rounded-lg px-3 font-medium text-brand hover:bg-brand-soft"
                      >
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
