import { cn } from "../../utils/cn.js";

const Brand = ({ className }) => (
  <span
    className={cn("inline-flex items-baseline gap-2.5 leading-none", className)}
  >
    <span className="font-brand font-normal tracking-[0.2em]">PURON</span>
    <span
      lang="bn"
      className="font-bangla text-[0.85em] font-normal tracking-normal opacity-90"
    >
      পূরণ
    </span>
  </span>
);

export default Brand;