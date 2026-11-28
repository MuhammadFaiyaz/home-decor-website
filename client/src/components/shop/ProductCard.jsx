import { Link } from "react-router";
import { cn } from "../../utils/cn.js";
import { resized, srcSet } from "../../utils/imageUrl.js";
import { formatPrice } from "../../utils/money.js";
import { getPricing } from "../../utils/product.js";
import AddToCartButton from "./AddToCartButton.jsx";

const SIZES = "(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw";
const tag = "rounded-full px-2.5 py-0.5 text-xs font-bold";

const ProductCard = ({ product, eager = false }) => {
  const { hasDiscount, saving, soldOut, lowStock } = getPricing(product);
  const image = product.images?.[0];

  return (
    <li className="relative flex flex-col gap-2 rounded-2xl border border-line bg-surface p-3 transition hover:shadow-md has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-brand md:p-4">
      {image ? (
        <img
          src={resized(image.url, 480)}
          srcSet={srcSet(image.url)}
          sizes={SIZES}
          alt=""
          width="480"
          height="480"
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          decoding="async"
          className={cn(
            "aspect-square w-full rounded-xl bg-muted object-cover",
            soldOut && "opacity-60",
          )}
        />
      ) : (
        <div
          aria-hidden="true"
          className="grid aspect-square w-full place-items-center rounded-xl bg-muted text-xs text-ink-soft"
        >
          No image
        </div>
      )}

      {/* The row keeps its height even without tags, so names line up across a row */}
      <div className="flex min-h-6 flex-wrap gap-1.5">
        {soldOut && (
          <span className={cn(tag, "bg-ink text-white")}>Out of stock</span>
        )}
        {hasDiscount &&
          !soldOut(
            <span className={cn(tag, "bg-ink text-white")}>
              Save {formatPrice(saving)}
            </span>,
          )}
        {lowStock && (
          <span className={cn(tag, "bg-accent text-ink")}>
            Only {product.stock} left
          </span>
        )}
      </div>

      <h3 className="line-clamp-2 font-sans text-base font-medium text-ink">
        {/* The ::after stretches this link over the whole card: one big tap target */}
        <Link
          to={`/product/${product.slug}`}
          className="after:absolute after:inset-0 focus-visible:outline-none"
        >
          {product.name}
        </Link>
      </h3>

      <div className="mt-auto flex flex-col gap-3 pt-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="sr-only">Price: </span>
          <span className="text-xl font-bold text-ink md:text-2xl">
            {formatPrice(product.price)}
          </span>
          {hasDiscount && (
            <>
              <span className="sr-only">Original price: </span>
              <span className="text-sm text-ink-soft line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            </>
          )}
        </p>

        {/* z-10 keeps the button clickable above the stretched link */}
        <div className="relative z-10">
          <AddToCartButton product={product} />
        </div>
      </div>
    </li>
  );
};

// The skeleton appears while products are loading, preventing a blank screen.
export const ProductCardSkeleton = () => (
  <li className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-3 md:p-4">
    <div className="aspect-square w-full animate-pulse rounded-xl bg-line/70 motion-reduce:animate-none" />
    <div className="h-6" />
    <div className="h-5 w-3/4 animate-pulse rounded bg-line/70 motion-reduce:animate-none" />
    <div className="mt-2 h-7 w-1/2 animate-pulse rounded bg-line/70 motion-reduce:animate-none" />
    <div className="h-11 animate-pulse rounded-full bg-line/70 motion-reduce:animate-none" />
  </li>
);

export default ProductCard;
