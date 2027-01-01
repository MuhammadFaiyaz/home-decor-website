import { cn } from "../../utils/cn.js";

const QuantityStepper = ({
  value,
  onChange,
  min = 1,
  max,
  label = "Quantity",
}) => {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex h-8 items-center overflow-hidden rounded-full bg-surface border border-line"
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="grid size-8 place-items-center text-base text-brand transition hover:bg-muted disabled:text-ink-soft/40 border border-line rounded-l-full"
      >
        <span aria-hidden="true">−</span>
      </button>

      <output
        aria-live="polite"
        className="min-w-7 text-center text-sm font-semibold tabular-nums text-ink"
      >
        {value}
      </output>

      <button
        type="button"
        aria-label="Increase quantity"
        disabled={max !== undefined && value >= max}
        onClick={() => onChange(value + 1)}
        className="grid size-8 place-items-center rounded-r-full bg-brand/5 text-base text-brand transition hover:bg-brand/10 disabled:text-ink-soft/40 border border-line"
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
};

export default QuantityStepper;