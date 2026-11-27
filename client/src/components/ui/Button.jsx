import { cn } from "../../utils/cn.js";
import Spinner from "./Spinner.jsx";

const base =
  "inline-flex h-12 items-center justify-center gap-2 px-6 font-semibold tracking-wide transition disabled:cursor-not-allowed";

const shapes = { pill: "rounded-full", rounded: "rounded-xl" };

const variants = {
  primary:
    "bg-brand text-white hover:bg-brand-dark active:bg-brand-deep disabled:bg-muted disabled:text-ink-soft",
  secondary:
    "border-2 border-brand bg-surface text-brand hover:bg-brand-soft disabled:border-line disabled:bg-muted disabled:text-ink-soft",
  accent:
    "bg-accent text-ink hover:bg-accent-dark disabled:bg-muted disabled:text-ink-soft",
  danger:
    "border border-danger/30 bg-surface text-danger hover:bg-danger-soft disabled:bg-muted disabled:text-ink-soft",
  ghost: "h-auto px-0 text-brand hover:underline disabled:text-ink-soft",
};

const Button = ({
  variant = "primary",
  shape = "pill",
  type = "button",
  loading = false,
  fullWidth = false,
  disabled = false,
  className,
  children,
  ...props
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    aria-busy={loading}
    className={cn(
      base,
      shapes[shape],
      variants[variant],
      fullWidth && "w-full",
      className,
    )}
    {...props}
  >
    {loading && <Spinner />}
    {children}
  </button>
);

export default Button;