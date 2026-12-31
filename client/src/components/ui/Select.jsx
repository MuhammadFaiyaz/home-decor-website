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
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-ink">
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
            "h-11 w-full appearance-none rounded-md border border-line bg-muted pl-4 pr-10 text-sm text-ink",
            "cursor-pointer outline-none transition-colors focus:border-brand focus:ring-0 focus:shadow-none",
            !props.value && "text-ink-soft",
            error && "border-danger focus:border-danger"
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
          size={18}
          strokeWidth={1.8}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft"
        />
      </div>

      {(error || hint) && (
        <p
          id={`${id}-msg`}
          className={cn("text-xs", error ? "text-danger" : "text-ink-soft")}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
};

export default Select;