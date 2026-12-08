import { useId } from "react";
import { cn } from "../../utils/cn.js";

const Textarea = ({
  id: idProp,
  label,
  className,
  ref,
  error,
  hint,
  rows = 3,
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

      <textarea
        {...props}
        id={id}
        ref={ref}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        className={cn(
          "w-full resize-y rounded-xl border bg-surface px-4 py-3 text-base text-ink placeholder:text-ink-soft",
          "focus:outline-none focus:ring-2",
          error
            ? "border-danger focus:border-danger focus:ring-danger/20"
            : "border-line focus:border-brand focus:ring-brand/20",
        )}
      />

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

export default Textarea;
