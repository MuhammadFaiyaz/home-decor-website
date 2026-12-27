import { Link, useSearchParams } from "react-router";
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Clock,
  Coins,
  Package,
  PackageX,
  TrendingUp,
} from "lucide-react";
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

const card =
  "rounded-md border border-[#e6ebf3] bg-surface p-2 shadow-xs md:p-4";

const Delta = ({ now, before }) => {
  if (!before) {
    return now > 0 ? (
      <span className="rounded-full bg-admin-bg px-2.5 py-0.5 text-xs font-medium text-admin-soft">
        No prior period
      </span>
    ) : null;
  }

  const pct = Math.round(((now - before) / before) * 100);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        pct > 0 && "bg-success-soft text-success",
        pct < 0 && "bg-danger-soft text-danger",
        pct === 0 && "bg-admin-bg text-admin-soft",
      )}
    >
      {pct > 0 ? "▲" : pct < 0 ? "▼" : "•"} {Math.abs(pct)}% vs before
    </span>
  );
};

const Attention = ({ to, label, value, tone, hint, icon: Icon, iconClass }) => (
  <Link
    to={to}
    className={cn(
      "group flex flex-col justify-between gap-3 rounded-md border bg-surface p-2 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md",
      value > 0 ? tone : "border-[#e6ebf3]",
    )}
  >
    <div className="flex items-center justify-between gap-2">
      {Icon && (
        <div
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-md",
            iconClass,
          )}
        >
          <Icon className="size-[18px]" />
        </div>
      )}
      <span className="text-xs font-medium text-admin-soft transition group-hover:text-brand">
        View →
      </span>
    </div>
    <div>
      <p className="font-price text-2xl font-bold leading-none tabular-nums text-admin-ink">
        {value}
      </p>
      <p className="mt-1.5 text-xs font-semibold text-admin-ink">{label}</p>
      <p className="mt-0.5 text-[11px] text-admin-soft">{hint}</p>
    </div>
  </Link>
);

const KpiTile = ({ icon: Icon, iconClass, label, value }) => (
  <div className="flex items-center gap-3.5 rounded-md border border-[#e6ebf3] bg-surface p-2 shadow-xs">
    <div
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-sm",
        iconClass,
      )}
    >
      <Icon className="size-5" />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-medium text-admin-soft">{label}</p>
      <p className="mt-0.5 truncate font-price text-xl font-bold tabular-nums text-admin-ink">
        {value}
      </p>
    </div>
  </div>
);

const Skeleton = () => (
  <div className="flex flex-col gap-4" aria-busy="true">
    {[28, 72, 56].map((h) => (
      <div
        key={h}
        style={{ height: `${h * 4}px` }}
        className="animate-pulse rounded-2xl bg-admin-line/60 motion-reduce:animate-none"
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
                "cursor-pointer rounded-md border px-4 py-2 text-sm font-semibold transition",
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
          {/* 1. Attention / Order pipeline above Total sales */}
          <section aria-label="Needs attention">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h2 className="font-sans text-sm font-semibold text-admin-ink">
                Needs attention
              </h2>
              <span className="text-xs text-admin-soft">Live queues</span>
            </div>
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              <Attention
                to="/admin/orders?status=pending"
                label="To confirm by phone"
                value={data.open.pending.count}
                tone="border-accent bg-accent-soft/45"
                hint="Pending orders"
                icon={Clock}
                iconClass="bg-accent-soft text-warning"
              />
              <Attention
                to="/admin/orders?status=confirmed"
                label={`Open for ${data.open.staleDays}+ days`}
                value={data.open.stale}
                tone="border-warning/40 bg-warning-soft"
                hint="Pending or confirmed"
                icon={AlertTriangle}
                iconClass="bg-brand-soft text-brand"
              />
              <Attention
                to="/admin/inventory?filter=out"
                label="Out of stock"
                value={inv?.out ?? 0}
                tone="border-danger/40 bg-danger-soft"
                hint="Active products"
                icon={PackageX}
                iconClass="bg-danger-soft text-danger"
              />
              <Attention
                to="/admin/inventory"
                label={`Low (${inv?.lowStockAt ?? 5} or fewer)`}
                value={inv?.low ?? 0}
                tone="border-warning/40 bg-warning-soft"
                hint="Active products"
                icon={Package}
                iconClass="bg-accent-soft text-warning"
              />
            </div>
          </section>

          {/* 2. Hero: Total sales (with chart) + KPI stack */}
          <section
            aria-label="Sales overview"
            className="grid items-start gap-4 lg:grid-cols-[1fr_18.5rem]"
          >
            <div className={card}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-admin-soft">
                    Total sales
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2.5">
                    <p className="font-price text-3xl font-bold tabular-nums text-admin-ink md:text-[32px]">
                      {formatPrice(data.sales.revenue)}
                    </p>
                    <Delta
                      now={data.sales.revenue}
                      before={data.previous.revenue}
                    />
                  </div>
                  <p className="mt-1 text-xs text-admin-soft">
                    vs {formatPrice(data.previous.revenue)} before · delivered
                    orders
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
                  <TrendingUp className="size-3.5" />
                  Daily trend
                </span>
              </div>

              <div className="mt-4 border-t border-admin-line/70 pt-4">
                {data.daily.length > 1 ? (
                  <SalesChart days={data.daily} />
                ) : (
                  <p className="py-8 text-center text-sm text-admin-soft">
                    Choose a longer range to see a daily chart.
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-3">
              <KpiTile
                icon={Coins}
                iconClass="bg-brand-soft text-brand"
                label="Average order"
                value={formatPrice(data.sales.average)}
              />
              <KpiTile
                icon={CheckCircle2}
                iconClass="bg-success-soft text-success"
                label="Delivered orders"
                value={data.sales.orders}
              />
              <KpiTile
                icon={Box}
                iconClass="bg-accent-soft text-warning"
                label="Units sold"
                value={data.sales.units}
              />
            </div>
          </section>

          {/* 3. Balanced operations row: In progress + Low stock */}
          <div className="grid gap-4 lg:grid-cols-2">
            <section className={card}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-sans text-base font-bold text-admin-ink">
                  In progress
                </h2>
                <Link
                  to="/admin/orders"
                  className="text-sm font-semibold text-brand hover:underline"
                >
                  View orders
                </Link>
              </div>
              <p className="mt-1 text-xs text-admin-soft">
                Cash to collect on orders not delivered yet
              </p>
              <p className="mt-2.5 font-price text-2xl font-bold tabular-nums text-admin-ink">
                {formatPrice(
                  data.open.pending.total + data.open.confirmed.total,
                )}
              </p>

              <dl className="mt-4 divide-y divide-admin-line/70 rounded-sm border border-admin-line/80 bg-admin-bg/50 px-3.5 text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-admin-soft">Pending</dt>
                  <dd className="font-semibold tabular-nums text-admin-ink">
                    {data.open.pending.count}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-admin-soft">Confirmed</dt>
                  <dd className="font-semibold tabular-nums text-admin-ink">
                    {data.open.confirmed.count}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="font-medium text-admin-ink">New orders today</dt>
                  <dd className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold tabular-nums text-brand">
                    {data.newToday}
                  </dd>
                </div>
              </dl>
            </section>

            <section className={card}>
              <div className="flex items-center justify-between gap-2">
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
              <p className="mt-1 text-xs text-admin-soft">
                Active items that need restocking soon
              </p>

              {low.isPending ? (
                <p className="py-6 text-sm text-admin-soft">Loading…</p>
              ) : (low.data?.products ?? []).length === 0 ? (
                <p className="mt-4 rounded-sm border border-dashed border-admin-line py-8 text-center text-sm text-admin-soft">
                  Every active product has enough stock.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-admin-line/70 rounded-sm border border-admin-line/80 px-3.5">
                  {low.data.products.map((p) => (
                    <li
                      key={p._id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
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

          {/* 4. Top selling products */}
          <section className={card}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-base font-bold text-admin-ink">
                Top selling products
              </h2>
              <span className="text-xs text-admin-soft">Delivered orders</span>
            </div>

            {data.topProducts.length === 0 ? (
              <p className="mt-4 rounded-sm border border-dashed border-admin-line py-8 text-center text-sm text-admin-soft">
                No delivered orders in this range yet.
              </p>
            ) : (
              <ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {data.topProducts.map((p, i) => (
                  <li
                    key={p.productId}
                    className="flex items-center gap-3 rounded-sm border border-admin-line/80 bg-brand-soft/60 p-2"
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface text-xs font-bold text-admin-soft ring-1 ring-admin-line">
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
                    <p className="font-price text-sm text-brand font-semibold tabular-nums text-admin-ink">
                      {formatPrice(p.revenue)}
                    </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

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
