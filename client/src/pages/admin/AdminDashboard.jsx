import { Link, useSearchParams } from "react-router";
import { StockBadge } from "../../components/admin/ProductBadges.jsx";
import SalesChart from "../../components/admin/SalesChart.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Button from "../../components/ui/Button.jsx";
import { useDashboard } from "../../hooks/useDashboard.js";
import {
  useInventoryList,
  useInventorySummary,
} from "../../hooks/useInventory.js";
import { cn } from "../../utils/cn.js";
import { resized } from "../../utils/imageUrl.js";
import { formatPrice } from "../../utils/money.js";
import { formatDay } from "../../utils/order.js";

const RANGES = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "month", label: "This month" },
  { value: "last_month", label: "Last month" },
];

const card = "rounded-xl border border-admin-line bg-surface p-4 md:p-5";
const h2 = "mb-3 font-sans text-base font-bold text-admin-ink";

// Percentage change against the period before
const Delta = ({ now, before }) => {
  if (!before) {
    return now > 0 ? (
      <span className="text-xs text-admin-soft">Nothing to compare with</span>
    ) : null;
  }

  const pct = Math.round(((now - before) / before) * 100);
  return (
    <span
      className={cn(
        "text-xs font-semibold",
        pct > 0 && "text-success",
        pct < 0 && "text-danger",
        pct === 0 && "text-admin-soft",
      )}
    >
      {pct > 0 ? "▲" : pct < 0 ? "▼" : "•"} {Math.abs(pct)}% vs before
    </span>
  );
};

const Stat = ({ label, value, children }) => (
  <div className={card}>
    <p className="text-xs font-medium text-admin-soft">{label}</p>
    <p className="mt-1 font-price text-2xl font-bold text-admin-ink md:text-3xl">
      {value}
    </p>
    <div className="mt-1 min-h-4">{children}</div>
  </div>
);

// A number that needs the admin's attention, and links to where it is fixed
const Attention = ({ to, label, value, tone, hint }) => (
  <Link
    to={to}
    className={cn(
      "rounded-xl border bg-surface p-4 transition hover:shadow-md",
      value > 0 ? tone : "border-admin-line",
    )}
  >
    <p className="text-xs font-medium text-admin-soft">{label}</p>
    <p className="mt-1 font-price text-3xl font-bold text-admin-ink">{value}</p>
    <p className="text-xs text-admin-soft">{hint}</p>
  </Link>
);

const Skeleton = () => (
  <div className="flex flex-col gap-4" aria-busy="true">
    {[24, 28, 64].map((h) => (
      <div
        key={h}
        style={{ height: `${h * 4}px` }}
        className="animate-pulse rounded-xl bg-admin-line/60 motion-reduce:animate-none"
      />
    ))}
  </div>
);

const AdminDashboard = () => {
  const [params, setParams] = useSearchParams();
  const raw = params.get("range");
  const range = RANGES.some((r) => r.value === raw) ? raw : "7d";

  const { data, isPending, isError, isPlaceholderData, refetch } =
    useDashboard(range);
  const { data: inv } = useInventorySummary();
  const low = useInventoryList({ page: 1, limit: 5, filter: "attention" });

  const pickRange = (value) =>
    setParams(value === "7d" ? {} : { range: value }, { replace: true });

  return (
    <div className="flex flex-col gap-5">
      <title>Dashboard | Admin</title>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-admin-ink md:text-3xl">
            Dashboard
          </h1>
          {data && (
            <p className="text-sm text-admin-soft">
              {data.range.from === data.range.to
                ? formatDay(data.range.from)
                : `${formatDay(data.range.from)} – ${formatDay(data.range.to)}`}
            </p>
          )}
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Time range"
        >
          {RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              aria-pressed={range === r.value}
              onClick={() => pickRange(r.value)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition",
                range === r.value
                  ? "border-brand bg-brand text-white"
                  : "border-admin-line bg-surface text-admin-text hover:border-brand",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {isPending ? (
        <Skeleton />
      ) : isError && !data ? (
        <Alert variant="error" title="Could not load the dashboard">
          <Button variant="ghost" onClick={() => refetch()}>
            Try again
          </Button>
        </Alert>
      ) : (
        <div
          className={cn(
            "flex flex-col gap-5 transition-opacity",
            isPlaceholderData && "opacity-60",
          )}
        >
          {/* Needs attention */}
          <section
            aria-label="Needs attention"
            className="grid grid-cols-2 gap-3 lg:grid-cols-4"
          >
            <Attention
              to="/admin/orders?status=pending"
              label="To confirm by phone"
              value={data.open.pending.count}
              tone="border-accent bg-accent-soft/40"
              hint="Pending orders"
            />
            <Attention
              to="/admin/orders?status=confirmed"
              label={`Open for ${data.open.staleDays}+ days`}
              value={data.open.stale}
              tone="border-warning/40 bg-warning-soft"
              hint="Pending or confirmed, not delivered"
            />
            <Attention
              to="/admin/inventory?filter=out"
              label="Out of stock"
              value={inv?.out ?? 0}
              tone="border-danger/40 bg-danger-soft"
              hint="Active products"
            />
            <Attention
              to="/admin/inventory"
              label={`Low (${inv?.lowStockAt ?? 5} or fewer)`}
              value={inv?.low ?? 0}
              tone="border-warning/40 bg-warning-soft"
              hint="Active products"
            />
          </section>

          {/* Sales */}
          <section
            aria-label="Sales"
            className="grid grid-cols-2 gap-3 lg:grid-cols-4"
          >
            <Stat label="Sales" value={formatPrice(data.sales.revenue)}>
              <Delta now={data.sales.revenue} before={data.previous.revenue} />
            </Stat>
            <Stat label="Delivered orders" value={data.sales.orders}>
              <Delta now={data.sales.orders} before={data.previous.orders} />
            </Stat>
            <Stat
              label="Average order"
              value={formatPrice(data.sales.average)}
            />
            <Stat label="Units sold" value={data.sales.units} />
          </section>

          <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
            <section className={card}>
              <h2 className={h2}>Sales per day</h2>
              {data.daily.length > 1 ? (
                <SalesChart days={data.daily} />
              ) : (
                <p className="py-6 text-sm text-admin-soft">
                  Choose a longer range to see a chart.
                </p>
              )}
            </section>

            <section className={card}>
              <h2 className={h2}>In progress</h2>
              <p className="text-xs text-admin-soft">
                Cash to collect on orders not delivered yet
              </p>
              <p className="mt-1 font-price text-2xl font-bold text-admin-ink">
                {formatPrice(
                  data.open.pending.total + data.open.confirmed.total,
                )}
              </p>
              <ul className="mt-3 flex flex-col gap-1 text-sm text-admin-text">
                <li className="flex justify-between">
                  <span>Pending</span>
                  <span>{data.open.pending.count}</span>
                </li>
                <li className="flex justify-between">
                  <span>Confirmed</span>
                  <span>{data.open.confirmed.count}</span>
                </li>
                <li className="flex justify-between border-t border-admin-line pt-1">
                  <span>New orders today</span>
                  <span className="font-semibold">{data.newToday}</span>
                </li>
              </ul>
            </section>
          </div>

          <div className="grid items-start gap-4 lg:grid-cols-2">
            <section className={card}>
              <h2 className={h2}>Top selling products</h2>
              {data.topProducts.length === 0 ? (
                <p className="py-4 text-sm text-admin-soft">
                  No delivered orders in this range yet.
                </p>
              ) : (
                <ol className="flex flex-col gap-3">
                  {data.topProducts.map((p, i) => (
                    <li key={p.productId} className="flex items-center gap-3">
                      <span className="w-5 text-sm font-bold text-admin-soft">
                        {i + 1}
                      </span>
                      {p.image ? (
                        <img
                          src={resized(p.image, 120)}
                          alt=""
                          width="44"
                          height="44"
                          loading="lazy"
                          className="size-11 shrink-0 rounded-lg bg-admin-bg object-cover"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="size-11 shrink-0 rounded-lg bg-admin-bg"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-admin-ink">
                          {p.name}
                        </p>
                        <p className="text-xs text-admin-soft">
                          {p.qty} {p.qty === 1 ? "unit" : "units"}
                        </p>
                      </div>
                      <p className="font-price text-sm font-semibold text-admin-ink">
                        {formatPrice(p.revenue)}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className={card}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-sans text-base font-bold text-admin-ink">
                  Low stock
                </h2>
                <Link
                  to="/admin/inventory"
                  className="text-sm font-semibold text-brand hover:underline"
                >
                  Open inventory
                </Link>
              </div>
              {low.isPending ? (
                <p className="py-4 text-sm text-admin-soft">Loading…</p>
              ) : (low.data?.products ?? []).length === 0 ? (
                <p className="py-4 text-sm text-admin-soft">
                  Every active product has enough stock.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {low.data.products.map((p) => (
                    <li key={p._id} className="flex items-center gap-3">
                      <p className="min-w-0 flex-1 truncate text-sm font-medium text-admin-ink">
                        {p.name}
                      </p>
                      <StockBadge stock={p.stock} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <p className="text-xs text-admin-soft">
            Sales count delivered orders on the day they were delivered, at the
            product price (the courier charge is not included). Times are in
            Bangladesh time.
          </p>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
