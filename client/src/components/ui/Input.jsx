import { useId, useState } from "react";
import { cn } from "../../utils/cn.js";

const EyeIcon = ({ off }) => (
  <svg
    className="size-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M3 3l18 18" />}
  </svg>
);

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
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-ink">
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
            "h-12 w-full rounded-xl border bg-surface px-4 text-base text-ink placeholder:text-ink-soft",
            "focus:outline-none focus:ring-2",
            isPassword && "pr-12",
            error
              ? "border-danger focus:border-danger focus:ring-danger/20"
              : "border-line focus:border-brand focus:ring-brand/20",
          )}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-ink-soft hover:text-ink"
          >
            <EyeIcon off={visible} />
          </button>
        )}
      </div>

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
export default Input;
