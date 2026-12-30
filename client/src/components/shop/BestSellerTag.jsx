import { cn } from "../../utils/cn.js";

const BestSellerTag = ({ className }) => (
  <span
    className={cn(
      "rounded bg-brand-navy px-1.5 py-1 text-[11px] font-bold leading-none text-white md:text-xs",
      className,
    )}
  >
    Best Seller
  </span>
);

export default BestSellerTag;