import { cn } from "../../utils/cn.js";

const QuantityStepper = ({
  value,
  onChange,
  min = 1,
  max,
  label = "Quantity",
  bordered = true,
  square = false,
}) => {
  const step = cn(
    "grid size-9 shrink-0 place-items-center text-md text-ink transition",
    "hover:bg-muted disabled:text-ink-soft/40 disabled:hover:bg-transparent",
    square && "border-r border-line",
    !square && "rounded-full",
  );

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-center",
        square
          ? "h-8 overflow-hidden border border-line bg-surface"
          : bordered && "h-12 rounded-full border border-line bg-surface px-1",
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={step}
      >
        <span aria-hidden="true">−</span>
      </button>

      <output
        aria-live="polite"
        className={cn(
          "min-w-7 text-center text-sm font-semibold tabular-nums text-ink",
          square && "grid h-9 min-w-12 place-items-center border-r border-line",
        )}
      >
        {value}
      </output>

      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={cn(step, square && "border-r-0")}
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
};

export default QuantityStepper;
