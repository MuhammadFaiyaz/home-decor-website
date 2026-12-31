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
          "w-full resize-y rounded-md border border-line bg-muted px-4 py-3 text-sm text-ink placeholder:text-ink-soft",
          "outline-none transition-colors focus:border-brand focus:ring-0 focus:shadow-none",
          error && "border-danger focus:border-danger"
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