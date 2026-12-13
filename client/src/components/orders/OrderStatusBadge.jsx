import { cn } from "../../utils/cn.js";
import { STATUS } from "../../utils/order.js";

const OrderStatusBadge = ({ status, className }) => {
  const info = STATUS[status] ?? STATUS.pending;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        info.badge,
        className,
      )}
    >
      {info.label}
    </span>
  );
};

export default OrderStatusBadge;