import { Link, useParams } from "react-router";
import OrderDetailsView from "../components/orders/OrderDetailsView.jsx";
import Alert from "../components/ui/Alert.jsx";
import Button, { buttonStyles } from "../components/ui/Button.jsx";
import { SITE } from "../config/site.js";
import { useMyOrder } from "../hooks/useMyOrder.js";

const OrderDetails = () => {
  const { orderNumber } = useParams();
  const {
    data: order,
    isPending,
    isError,
    error,
    refetch,
  } = useMyOrder(orderNumber);

  const back = (
    <Link
      to="/profile/orders"
      className="text-sm font-semibold text-brand hover:underline"
    >
      ← All orders
    </Link>
  );

  if (isPending) {
    return (
      <div className="mx-auto w-full max-w-3xl" aria-busy="true">
        <div className="h-64 animate-pulse rounded-2xl bg-line/70 motion-reduce:animate-none" />
      </div>
    );
  }

  if (isError) {
    const notFound = error.response?.status === 404;
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        {back}
        {notFound ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
            <p className="font-semibold text-ink">Order not found</p>
            <Link to="/profile/orders" className={buttonStyles({ size: "sm" })}>
              View my orders
            </Link>
          </div>
        ) : (
          <Alert variant="error" title="Could not load this order">
            <Button variant="ghost" onClick={() => refetch()}>
              Try again
            </Button>
          </Alert>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <title>{`Order ${order.orderNumber} | ${SITE.name}`}</title>
      <meta name="robots" content="noindex" />
      {back}
      <OrderDetailsView order={order} />
    </div>
  );
};

export default OrderDetails;
