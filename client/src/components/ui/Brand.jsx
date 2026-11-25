import { cn } from "../../utils/cn.js";

const SOURCES = {
  dark: "/logo.svg", // green logo for white and off-white backgrounds
  light: "/logo-white.svg" ,// white logo for green backgrounds
};

// The SVG viewBox is 805 x 171. Width and height reserve the space so the page does not
// jump while the image loads. Set the real size with a height class, e.g. className="h-8"

const Brand = ({ variant = "dark", className }) => {
  const kind = full ? "full" : "mark";
  return (
     <img
      src={SOURCES[variant]}
      alt="PURON"
      width={805}
      height={171}
      decoding="async"
      className={cn("w-auto select-none", className)}
    />
  )
};

export default Brand;