import { cn } from "../../utils/cn.js";
import { LEVELS, getPasswordStrength } from "../../utils/passwordStrength.js";

const COLORS = ["", "bg-danger", "bg-warning", "bg-success", "bg-success"];
const PasswordStrength = ({ value }) => {
  const level = getPasswordStrength(value);
  if (!level) return null;

  return (
    <div className="-mt-2" role="status">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              i <= level ? COLORS[level] : "bg-line",
            )}
          />
        ))}
      </div>
      <p className="mt-1 text-xs text-ink-soft">
        Password strength: {LEVELS[level]}
      </p>
    </div>
  );
};
export default PasswordStrength;
