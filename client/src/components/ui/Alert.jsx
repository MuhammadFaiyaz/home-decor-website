import { cn } from "../../utils/cn.js";

const styles = {
  success: "border-success/30 bg-success-soft text-success",
  warning: "border-warning/30 bg-warning-soft text-warning",
  error: "border-danger/30 bg-danger-soft text-danger",
  info: "border-info/30 bg-info-soft text-info",
};

const icons = {
  success: <path d="M5 13l4 4L19 7" />,
  warning: (
    <path d="M12 9v4m0 4h.01M10.3 3.9L2.4 18a2 2 0 001.7 3h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />
  ),
  error: <path d="M12 8v5m0 3h.01M12 22a10 10 0 100-20 10 10 0 000 20z" />,
  info: <path d="M12 16v-4m0-4h.01M12 22a10 10 0 100-20 10 10 0 000 20z" />,
};

const Alert = ({ variant = "info", title, children, className }) => (
  <div
    role={variant === "error" ? "alert" : "status"}
    className={cn(
      "flex gap-3 rounded-lg border p-3 text-sm",
      styles[variant],
      className,
    )}
  >
    <svg
      className="mt-0.5 size-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[variant]}
    </svg>
    <div>
      {title && <p className="font-medium">{title}</p>}
      {children && <div className={title ? "mt-0.5" : ""}>{children}</div>}
    </div>
  </div>
);

export default Alert;
