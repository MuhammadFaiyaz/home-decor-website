import { cn } from "../../utils/cn.js";
import { formatDate, STATUS, STATUS_FLOW } from "../../utils/order.js";

// Normal orders show the whole path (done steps are filled).
// Cancelled orders show only what really happened.

const buildSteps = (status, history) => {
  if (status === "cancelled") {
    const steps = history.map((h) => ({
      key: `${h.status}-${h.at}`,
      status: h.status,
      at: h.at,
      note: h.note,
      done: true,
    }));
    return steps.length ? steps : [{ key: status, status, done: true }];
  }

  const at = new Map(history.map((h) => [h.status, h.at]));
  const current = Math.max(STATUS_FLOW.indexOf(status), 0);
  return STATUS_FLOW.map((step, index) => ({
    key: step,
    status: step,
    at: at.get(step),
    done: index <= current,
  }));
};

const OrderTimeline = ({ status, history = [] }) => {
  const steps = buildSteps(status, history);

  return (
    <ol aria-label="Order progress" className="flex flex-col">
      {steps.map((step, index) => {
        const cancelled = step.status === "cancelled";
        const last = index === steps.length - 1;

        return (
          <li key={step.key} className="relative flex gap-3 pb-5 last:pb-0">
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-[11px] top-6 h-full w-0.5",
                  step.done && steps[index + 1].done ? "bg-success" : "bg-line",
                )}
              />
            )}

            <span
              aria-hidden="true"
              className={cn(
                "relative z-10 grid size-6 shrink-0 place-items-center rounded-full border-2",
                cancelled
                  ? "border-danger bg-danger text-white"
                  : step.done
                    ? "border-success bg-success text-white"
                    : "border-line bg-surface",
              )}
            >
              {step.done && (
                <svg
                  className="size-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              )}
            </span>

            <div className="min-w-0">
              <p
                className={cn(
                  "text-sm font-semibold",
                  step.done ? "text-ink" : "text-ink-soft",
                  cancelled && "text-danger",
                )}
              >
                {STATUS[step.status]?.label ?? step.status}
              </p>
              {step.at && (
                <p className="text-xs text-ink-soft">{formatDate(step.at)}</p>
              )}
              {step.note && (
                <p className="text-sm text-ink-soft">{step.note}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default OrderTimeline