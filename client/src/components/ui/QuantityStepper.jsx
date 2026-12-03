import { cn } from "../../utils/cn.js";

const step =
  "grid size-11 place-items-center rounded-full text-xl text-ink transition hover:bg-muted disabled:text-ink-soft/40 disabled:hover:bg-transparent";

// bordered: the pill used on laptops. Without it the stepper sits inside a card (phones).
const QuantityStepper = ({ value, onChange, min = 1, max, label = "Quantity", bordered = true }) => (
  <div
    role="group"
    aria-label={label}
    className={cn(
      "inline-flex items-center",
      bordered && "h-12 rounded-full border border-line bg-surface px-1",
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
    <output aria-live="polite" className="min-w-8 text-center font-semibold tabular-nums text-ink">
      {value}
    </output>
    <button
      type="button"
      aria-label="Increase quantity"
      disabled={value >= max}
      onClick={() => onChange(value + 1)}
      className={step}
    >
      <span aria-hidden="true">+</span>
    </button>
  </div>
)
export default QuantityStepper