import { cn } from "../../utils/cn.js";
import Spinner from "./Spinner.jsx";

const base =
  "inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 font-medium tracking-wide transition disabled:cursor-not-allowed";

const variants = {
  primary:
    "bg-blood text-white hover:bg-blood-dark active:bg-blood-deep disabled:bg-muted disabled:text-ink-soft",
  secondary:
    "border border-line bg-surface text-ink hover:border-blood hover:text-blood disabled:bg-muted disabled:text-ink-soft",
  ghost: "h-auto px-0 text-blood hover:underline disabled:text-ink-soft",
  danger:
  'border border-danger/30 bg-surface text-danger hover:bg-danger-soft disabled:bg-muted disabled:text-ink-soft',
};

const Button = ({
  variant = "primary",
  type = "button",
  loading = false,
  fullWidth = false,
  disabled = false,
  className,
  children,
  ...props
}) =>  (
  <button
    type={type}
    disabled={disabled || loading}
    aria-busy={loading}
    className={cn(base, variants[variant], fullWidth && "w-full", className)}
    {...props}
  >
    {loading && <Spinner />}
    {children}
  </button>
);
export default Button;
