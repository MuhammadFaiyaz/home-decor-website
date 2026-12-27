import { cn } from "../../utils/cn.js";
import { formatPrice } from "../../utils/money.js";
import { formatDay } from "../../utils/order.js";

const SalesChart = ({ days }) => {
  const max = Math.max(...days.map((d) => d.revenue), 1);

  return (
    <div>
      <div
        role="img"
        aria-label="Sales for each day. The numbers are in the table below."
        className="flex h-44 items-end gap-1"
      >
        {days.map((d) => (
          <div
            key={d.date}
            title={`${formatDay(d.date)}: ${formatPrice(d.revenue)} from ${d.orders} ${d.orders === 1 ? "order" : "orders"}`}
            className="group flex h-full flex-1 items-end"
          >
            <div
              style={{
                height:
                  d.revenue === 0
                    ? "2px"
                    : `${Math.max((d.revenue / max) * 100, 3)}%`,
              }}
              className={cn(
                "w-full rounded-t transition-colors",
                d.revenue === 0
                  ? "bg-admin-line"
                  : "bg-brand/75 group-hover:bg-brand",
              )}
            />
          </div>
        ))}
      </div>

      <div className="mt-1 flex justify-between text-xs text-admin-soft">
        <span>{formatDay(days[0].date)}</span>
        <span>{formatDay(days[days.length - 1].date)}</span>
      </div>

      <table className="sr-only">
        <caption>Sales per day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Sales</th>
            <th scope="col">Orders</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <td>{formatDay(d.date)}</td>
              <td>{formatPrice(d.revenue)}</td>
              <td>{d.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SalesChart;
