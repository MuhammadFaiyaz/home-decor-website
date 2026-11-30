import { Link, useLocation } from "react-router";
import { useCart } from "../../hooks/useCart.js";
import { formatPrice } from "../../utils/money.js";
import { BagIcon } from "../ui/icons.jsx";


const HIDDEN_ON = ["/cart", "/checkout"];

const FloatingCart = () => {
  const { count, total } = useCart();
  const { pathname } = useLocation();

  if (count < 1 || HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  return (
    <Link
      to="/cart"
      aria-label={`Open cart: ${count} ${count === 1 ? "item" : "items"}, ${formatPrice(total)}`}
      className="fixed right-0 top-1/2 z-30 w-[74px] -translate-y-1/2 overflow-hidden rounded-l-xl border border-r-0 border-line bg-surface text-center shadow-lg transition hover:shadow-xl md:w-[86px]"
    >
      <span className="flex flex-col items-center gap-0.5 bg-cart  p-1 text-xs font-semibold text-white">
        <BagIcon className="size-6" />
        {/* key restarts the little pop animation each time the number changes */}
        <span
          key={count}
          className="motion-safe:animate-[cart-pop_250ms_ease-out]"
        >
          {count} {count === 1 ? "Item" : "Items"}
        </span>
      </span>
      <span className="block px-1 py-1 font-price text-[13px] font-bold text-cart">
        {formatPrice(total)}
        {console.log(formatPrice(total))}
      </span>
    </Link>
  );
};
export default FloatingCart;
