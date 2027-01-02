import { cn } from "../../utils/cn.js";
import { resized } from "../../utils/imageUrl.js";

// Photo when there is one, otherwise the first letter of the name
const Avatar = ({ user, width = 96, className }) =>
  user.avatar?.url ? (
    <img
      src={resized(user.avatar.url, width)}
      alt=""
      className={cn("shrink-0 rounded-full object-cover", className)}
    />
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-accent font-serif font-semibold text-ink",
        className,
      )}
    >
      {user.name.trim().charAt(0).toUpperCase()}
    </span>
  );

export default Avatar;