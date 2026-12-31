
import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn.js";

const Select = ({
  id: idProp,
  label,
  className,
  ref,
  error,
  hint,
  placeholder,
  children,
  ...props
}) => {
  const generatedId = useId();
  const id = idProp ?? generatedId;

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-semibold tracking-wide text-ink"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <select
          {...props}
          id={id}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          className={cn(
            "h-[50px] w-full appearance-none rounded-md border bg-muted/30 px-4 pr-11 text-sm text-ink",
            "transition-all duration-200",
            "hover:border-ink-soft/50",
            "focus:bg-surface focus:outline-none focus:ring-4",
            "disabled:cursor-not-allowed disabled:opacity-60",
            error
              ? "border-danger focus:border-danger focus:ring-danger/10"
              : "border-line focus:border-brand focus:ring-brand/10",
          )}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {children}
        </select>

        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 size-[18px] -translate-y-1/2 text-ink-soft"
        />
      </div>

      {(error || hint) && (
        <p
          id={`${id}-msg`}
          className={cn(
            "text-xs leading-relaxed",
            error ? "text-danger" : "text-ink-soft",
          )}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
};

export default Select;
