
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../../utils/cn.js";

const Input = ({
  id: idProp,
  label,
  className,
  type = "text",
  ref,
  error,
  hint,
  ...props
}) => {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const [visible, setVisible] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword && visible ? "text" : type;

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
        <input
          {...props}
          id={id}
          ref={ref}
          type={inputType}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          className={cn(
            "h-[50px] w-full rounded-md border bg-muted/30 px-4 text-sm text-ink",
            "placeholder:text-ink-faint",
            "transition-all duration-200",
            "hover:border-ink-soft/50",
            "focus:bg-surface focus:outline-none focus:ring-4",
            "disabled:cursor-not-allowed disabled:opacity-60",
            isPassword && "pr-12",
            error
              ? "border-danger focus:border-danger focus:ring-danger/10"
              : "border-line focus:border-brand focus:ring-brand/10",
          )}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((value) => !value)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-ink-soft transition-colors hover:text-brand"
          >
            {visible ? (
              <EyeOff className="size-[18px]" />
            ) : (
              <Eye className="size-[18px]" />
            )}
          </button>
        )}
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

export default Input;
