import { useRef, useState } from "react";
import { cn } from "../../utils/cn.js";
import { resized, srcSet } from "../../utils/imageUrl.js";

// The big photo is at most 584px wide on a laptop (page capped at 1280px, two columns).
// With the 2x screens of many phones that means up to 1280px.
const MAIN_WIDTHS = [640, 960, 1280];
const MAIN_SIZES =
  "(min-width: 1280px) 584px, (min-width: 1024px) calc(50vw - 56px), (min-width: 768px) calc(100vw - 64px), calc(100vw - 32px)";

const THUMB_WIDTHS = [160, 320];
const THUMB_SIZES = "(min-width: 1024px) 140px, 22vw";

const ProductGallery = ({ images = [], name }) => {
  const [index, setIndex] = useState(0);
  const warmed = useRef(new Set());
  if (images.length === 0) {
    return (
      <div
        role="img"
        aria-label={`${name}, no photo yet`}
        className="grid aspect-square w-full place-items-center rounded-2xl bg-muted text-ink-soft"
      >
        No photo yet
      </div>
    );
  }

  const current = images[Math.min(index, images.length - 1)];

  // Download the big copy a moment before the shopper clicks the thumbnail
  const warm = (url) => {
    if (warmed.current.has(url)) return;
    warmed.current.add(url);
    const img = new Image();
    const set = srcSet(url, MAIN_WIDTHS);

    if (set) {
      img.sizes = MAIN_SIZES;
      img.srcset = set;
    }
    img.src = resized(url, 960);
  };

  return (
    <section
      aria-label="Product photos"
      className="flex flex-col gap-2 md:gap-3"
    >
      {/* The first photo is what the shopper sees first: load it at once */}
      <img
        src={resized(current.url, 960)}
        srcSet={srcSet(current.url, MAIN_WIDTHS)}
        sizes={MAIN_SIZES}
        alt={`${name}, photo ${index + 1} of ${images.length}`}
        width="1280"
        height="1280"
        loading="eager"
        fetchPriority={index === 0 ? "high" : undefined}
        decoding="async"
        className="aspect-square w-full rounded-2xl bg-muted object-contain"
      />
      {images.length > 1 && (
        <>
          <ul className="grid grid-cols-4 gap-2 md:gap-3">
            {images.map((image, i) => (
              <li key={image.url}>
                <button
                  type="button"
                  aria-label={`Show photo ${i + 1} of ${images.length}`}
                  aria-pressed={i === index}
                  onClick={() => setIndex(i)}
                  onPointerEnter={() => warm(image.url)}
                  onFocus={() => warm(image.url)}
                  className={cn(
                    "block w-full overflow-hidden rounded-xl border-2 bg-muted transition",
                    i === index
                      ? "border-brand"
                      : "border-transparent hover:border-line",
                  )}
                >
                  <img
                    src={resized(image.url, 160)}
                    srcSet={srcSet(image.url, THUMB_WIDTHS)}
                    sizes={THUMB_SIZES}
                    alt=""
                    width="160"
                    height="160"
                    loading="lazy"
                    decoding="async"
                    className="aspect-square w-full object-cover"
                  />
                </button>
              </li>
            ))}
          </ul>
          <p role="status" className="sr-only">
            Photo {index + 1} of {images.length}
          </p>
        </>
      )}
    </section>
  );
};
export default ProductGallery;
