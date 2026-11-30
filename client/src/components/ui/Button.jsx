import { cn } from "../../utils/cn.js";
import Spinner from "./Spinner.jsx";

const base =
  "inline-flex items-center justify-center gap-2 font-semibold tracking-wide transition disabled:cursor-not-allowed cursor-pointer";

const shapes = {
  pill: "rounded-full",
  rounded: "rounded-xl",
  square: "rounded-md",
};
const sizes = {
  md: "h-12 px-6",
  sm: "h-11 px-4 text-sm",
  xs: "h-10 px-3 text-sm",
};

const variants = {
  primary:
    "bg-brand text-white hover:bg-brand-dark active:bg-brand-deep disabled:bg-muted disabled:text-ink-soft",
  secondary:
    "border-2 border-brand bg-transparent text-brand hover:bg-brand-soft disabled:border-line disabled:bg-muted disabled:text-ink-soft",
  accent:
    "bg-accent text-ink hover:bg-accent-dark disabled:bg-muted disabled:text-ink-soft",
  danger:
    "border border-danger/30 bg-surface text-danger hover:bg-danger-soft disabled:bg-muted disabled:text-ink-soft",
  ghost: "text-brand hover:underline disabled:text-ink-soft",
  cart: "border border-cart bg-transparent text-cart hover:bg-cart/5 disabled:border-line disabled:bg-muted disabled:text-ink-soft",
};

// Class names for anything that should look like a button, e.g. a <Link>
export const buttonStyles = ({
  variant = "primary",
  shape = "pill",
  size = "md",
  fullWidth,
  className,
} = {}) =>
  variants === "ghost"
    ? cn(base, variants.ghost, className)
    : cn(
        base,
        variants[variant],
        shapes[shape],
        sizes[size],
        fullWidth && "w-full",
        className,
      );

const Button = ({
  variant,
  shape,
  size,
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
    className={buttonStyles({ variant, shape, size, fullWidth, className })}
    {...props}
  >
    {loading && <Spinner />}
    {children}
  </button>
);

export default Button;
