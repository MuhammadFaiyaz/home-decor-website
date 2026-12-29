import { cn } from "../../utils/cn.js";
import { formatPrice } from "../../utils/money.js";

const CouponTable = ({ coupons, isLoading, onToggle, onDelete }) => (
  <div className="overflow-x-auto rounded-2xl border border-[#e6ebf3] bg-surface shadow-xs">
    <table className="w-full text-left text-sm">
      <thead className="border-b border-admin-line bg-admin-bg text-xs uppercase text-admin-soft">
        <tr>
          <th className="px-4 py-3">Code</th>
          <th className="px-4 py-3">Discount</th>
          <th className="px-4 py-3">Min order</th>
          <th className="px-4 py-3">Used</th>
          <th className="px-4 py-3">Status</th>
          <th className="px-4 py-3 text-right">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-admin-line">
        {isLoading ? (
          <tr>
            <td colSpan={6} className="px-4 py-6 text-center text-admin-soft">
              Loading...
            </td>
          </tr>
        ) : coupons.length === 0 ? (
          <tr>
            <td colSpan={6} className="px-4 py-6 text-center text-admin-soft">
              No coupons yet.
            </td>
          </tr>
        ) : (
          coupons.map((c) => (
            <tr key={c._id}>
              <td className="px-4 py-3 font-semibold text-admin-ink">
                {c.code}
              </td>
              <td className="px-4 py-3 tabular-nums">
                {c.type === "percentage" ? `${c.value}%` : formatPrice(c.value)}
              </td>
              <td className="px-4 py-3 tabular-nums">
                {formatPrice(c.minOrderAmount || 0)}
              </td>
              <td className="px-4 py-3 tabular-nums">
                {c.usedCount}
                {c.usageLimit ? ` / ${c.usageLimit}` : ""}
              </td>
              <td className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onToggle({ id: c._id, isActive: !c.isActive })}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    c.isActive
                      ? "bg-success-soft text-success"
                      : "bg-admin-bg text-admin-soft",
                  )}
                >
                  {c.isActive ? "Active" : "Disabled"}
                </button>
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => onDelete(c._id)}
                  className="text-xs font-semibold text-danger hover:underline"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

export default CouponTable;
