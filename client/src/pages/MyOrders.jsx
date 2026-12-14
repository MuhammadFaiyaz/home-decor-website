import { Link, useSearchParams } from "react-router";
import OrderCard from "../components/orders/OrderCard.jsx";
import PageNumbers from "../components/shop/PageNumbers.jsx";
import Alert from "../components/ui/Alert.jsx";
import Button, { buttonStyles } from "../components/ui/Button.jsx";
import { SITE } from "../config/site.js";
import { useMyOrders } from "../hooks/useMyOrders.js";
import { cn } from "../utils/cn.js";
import { STATUS, STATUS_TABS } from "../utils/order.js";

const LIMIT = 10;

const OrderSkeleton = () => (
  <li className="h-36 animate-pulse rounded-2xl bg-line/70 motion-reduce:animate-none" />
);

const MyOrders = () => {
  const [params] = useSearchParams();
  const rawStatus = params.get("status") ?? "";
  const status = rawStatus in STATUS ? rawStatus : "";
  const page = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);

  const { data, isPending, isError, isFetching, refetch } = useMyOrders({
    page,
    limit: LIMIT,
    status: status || undefined,
  });

  const orders = data?.orders ?? [];
  const meta = data?.meta;

  // Builds "?status=...&page=..." for the tabs and the page links
  const hrefFor = (nextPage, nextStatus = status) => {
    const next = new URLSearchParams();
    if (nextStatus) next.set("status", nextStatus);
    if (nextPage > 1) next.set("page", String(nextPage));
    const text = next.toString();
    return text ? `?${text}` : "";
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <title>{`My orders | ${SITE.name}`}</title>
      <meta name="robots" content="noindex" />

      <div className="flex items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-semibold text-brand-navy md:text-3xl">
          My orders
        </h1>
        <Link
          to="/profile"
          className="text-sm font-semibold text-brand hover:underline"
        >
          Back to profile
        </Link>
      </div>

      <nav
        aria-label="Filter by status"
        className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 md:mx-0 md:px-0"
      >
        
        {STATUS_TABS.map((tab) => (
          <Link
            key={tab.value}
            to={{ search: hrefFor(1, tab.value) }}
            aria-current={tab.value === status ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition",
              tab.value === status
                ? "border-brand bg-brand text-white"
                : "border-line bg-surface text-ink hover:border-brand",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {isError ? (
        <Alert variant="error" title="Could not load your orders">
          <Button variant="ghost" onClick={() => refetch()}>
            Try again
          </Button>
        </Alert>
      ) : isPending ? (
        <ul className="flex flex-col gap-3" aria-busy="true">
          {Array.from({length:3}, (_,i) => (
            <OrderSkeleton key={i} />
          ))}
        </ul>
      ): orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
          <p className="font-semibold text-ink">
            {status
              ? `No ${STATUS[status].label.toLowerCase()} orders`
              : "You have no orders yet"}
          </p>
          <p className="text-sm text-ink-soft">
            Orders placed without signing in are not shown here.
          </p>
          <Link to="/shop" className={buttonStyles({ size: "sm" })}>
            Start shopping
          </Link>
        </div>
      ) : (
        <>
          <ul
            aria-busy={isFetching}
            className={cn(
              "flex flex-col gap-3 transition-opacity",
              isFetching && "opacity-60",
            )}
          >
            {orders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </ul>
          <PageNumbers
            page={meta.page}
            totalPages={meta.totalPages}
            hrefFor={(p) => hrefFor(p)}
          />
        </>
      )}
    </div>
  );
};

export default MyOrders;
