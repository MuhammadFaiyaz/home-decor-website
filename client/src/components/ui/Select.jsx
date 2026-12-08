import { useId } from "react";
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

      <select
        {...props}
        id={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        className={cn(
          "h-12 w-full rounded-xl border bg-surface px-3 text-base text-ink",
          "focus:outline-none focus:ring-2",
          error
            ? "border-danger focus:border-danger focus:ring-danger/20"
            : "border-line focus:border-brand focus:ring-brand/20",
        )}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {children}
      </select>

      {(error || hint) && (
        <p
          id={`${id}-msg`}
          className={cn("text-sm", error ? "text-danger" : "text-ink-soft")}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
};
export default Select;
