import { Link } from "react-router";
import { cn } from "../../utils/cn.js";
import { resized, srcSet } from "../../utils/imageUrl.js";
import { formatPrice } from "../../utils/money.js";
import { getPricing } from "../../utils/product.js";
import AddToCartButton from "./AddToCartButton.jsx";
import BestSellerTag from "./BestSellerTag.jsx";

// Real image width: 2 columns on phones, 3 on tablets, 4 on laptops, page capped at 1280px
const SIZES =
  "(min-width: 1280px) 279px, (min-width: 1024px) calc(25vw - 41px), (min-width: 768px) calc(33vw - 28px), calc(50vw - 31px)";

const ProductCard = ({ product, eager = false }) => {
  const { hasDiscount, saving, soldOut, lowStock } = getPricing(product);
  const image = product.images?.[0];

  return (
    <li className="relative flex flex-col gap-1.5 rounded-md border border-line bg-surface p-1.5 transition hover:shadow-md has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-brand md:gap-2 md:p-2">
      <div className="relative">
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
              "aspect-square w-full rounded bg-muted object-cover",
              soldOut && "opacity-60",
            )}
          />
        ) : (
          <div
            aria-hidden="true"
            className="grid aspect-square w-full place-items-center rounded bg-muted text-xs text-ink-soft"
          >
            No image
          </div>
        )}

        {product.isBestSeller && (
          <BestSellerTag className="absolute left-1.5 top-1.5" />
        )}

        {/* Saving: top right corner of the image, like "-৳3,000" */}
        {hasDiscount && !soldOut && (
          <span className="absolute right-1.5 top-1.5 rounded border border-dashed border-brand bg-sky-100 px-1.5 py-1 font-price text-[11px] font-bold leading-none text-brand md:text-xs">
            <span aria-hidden="true">&minus;{formatPrice(saving)}</span>
            <span className="sr-only">Save {formatPrice(saving)}</span>
          </span>
        )}

        {lowStock && (
          <span className="absolute bottom-1.5 left-1.5 rounded bg-yellow-300/50 px-1.5 py-1 text-[11px] font-bold leading-none text-ink md:text-xs">
            Only {product.stock} left
          </span>
        )}
      </div>

      <h3 className="line-clamp-2 px-0.5 font-sans text-[13px] font-medium leading-snug text-ink md:text-sm">
        {/* The ::after stretches this link over the whole card: one big tap target */}
        <Link
          to={`/product/${product.slug}`}
          className="after:absolute after:inset-0 focus-visible:outline-none"
        >
          {product.name}
        </Link>
      </h3>

      <div className="mt-auto flex flex-col gap-2 px-0.5">
        <p className="flex flex-wrap items-baseline gap-x-1.5 font-price">
          <span className="sr-only">Price: </span>
          <span className="text-sm font-bold text-[#175BE2] md:text-lg">
            {formatPrice(product.price)}
          </span>
          {hasDiscount && (
            <>
              <span className="sr-only">Original price: </span>
              <span className="text-xs text-ink-faint line-through md:text-sm">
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

// Same size as a real card, so nothing jumps when the data arrives
export const ProductCardSkeleton = () => (
  <li className="flex flex-col gap-1.5 rounded-md border border-line bg-surface p-1.5 md:gap-2 md:p-2">
    <div className="aspect-square w-full animate-pulse rounded bg-line/70 motion-reduce:animate-none" />
    <div className="h-4 w-4/5 animate-pulse rounded bg-line/70 motion-reduce:animate-none" />
    <div className="h-6 w-1/2 animate-pulse rounded bg-line/70 motion-reduce:animate-none" />
    <div className="h-10 animate-pulse rounded-md bg-line/70 motion-reduce:animate-none" />
  </li>
);

export default ProductCard;
