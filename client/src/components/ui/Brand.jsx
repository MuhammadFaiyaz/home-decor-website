import { cn } from "../../utils/cn.js";

const SOURCES = {
  dark: { mark: "/logo-mark.svg", full: "/logo.svg" },
  light: { mark: "/logo-mark-white.svg", full: "/logo-white.svg" },
};

// Width and height attributes reserve the space, so the page does not jump when the logo loads.
// Size it from outside with a height class, e.g. className="h-8".
const SIZES = {
  mark: { width: 351, height: 150 },
  full: { width: 359, height: 226 },
};
const Brand = ({ variant = "dark", full = false, className }) => {
  const kind = full ? "full" : "mark";
  return (
     <img
      src={variant === "white" ? "/logo-white.svg" : "/logo.svg"}
      alt="PURON পূরণ"
      width={SIZES[kind].width}
      height={SIZES[kind].height}
      decoding="async"
      className={cn("w-auto select-none", className)}
    />
  )
};

export default Brand;