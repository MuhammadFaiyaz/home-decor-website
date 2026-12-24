import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { uploadImage } from "../../api/upload.api.js";
import { resized } from "../../utils/imageUrl.js";

const MAX_IMAGES = 8;
const MAX_MB = 5;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

const tileButton =
  "rounded-md bg-surface/95 px-2 py-1 text-xs font-semibold shadow-sm hover:bg-surface disabled:opacity-50";

// images: [{ url, publicId }]. The first one is the main image.
const ProductImages = ({ images, onChange, onBusyChange }) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(0);

  // Tell the form to wait while uploads are running
  useEffect(() => {
    onBusyChange?.(uploading > 0);
  }, [uploading, onBusyChange]);

  const add = async (fileList) => {
    const room = MAX_IMAGES - images.length;
    const files = [...fileList];
    if (files.length > room) {
      toast.error(
        `You can add ${room} more ${room === 1 ? "image" : "images"}`,
      );
    }

    let next = images;
    for (const file of files.slice(0, Math.max(room, 0))) {
      if (!TYPES.includes(file.type)) {
        toast.error(`${file.name}: use a JPG, PNG or WebP image`);
        continue;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        toast.error(`${file.name} is larger than ${MAX_MB} MB`);
        continue;
      }

      setUploading((n) => n + 1);
      try {
        const image = await uploadImage(file);
        next = [...next, image];
        onChange(next);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (inputRef.current) inputRef.current.value = ""; // allow picking the same file again
  };

  const remove = (index) => onChange(images.filter((_, i) => i !== index));
  const makeMain = (index) =>
    onChange([images[index], ...images.filter((_, i) => i !== index)]);

  const busy = uploading > 0;

  return (
    <div>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-3">
        {images.map((image, index) => (
          <li
            key={image.publicId ?? image.url}
            className="relative aspect-square overflow-hidden rounded-lg border border-admin-line bg-admin-bg"
          >
            <img
              src={resized(image.url, 240)}
              alt={`Product image ${index + 1}`}
              className="size-full object-cover"
            />
            {index === 0 && (
              <span className="absolute left-1 top-1 rounded-md bg-accent px-1.5 py-0.5 text-[11px] font-bold text-ink">
                Main
              </span>
            )}
            <div className="absolute inset-x-1 bottom-1 flex justify-between gap-1">
              {index > 0 ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => makeMain(index)}
                  className={tileButton}
                >
                  Make main
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                disabled={busy}
                onClick={() => remove(index)}
                aria-label={`Remove image ${index + 1}`}
                className={`${tileButton} text-danger`}
              >
                Remove
              </button>
            </div>
          </li>
        ))}

        {Array.from({ length: uploading }, (_, i) => (
          <li
            key={`up-${i}`}
            aria-hidden="true"
            className="grid aspect-square animate-pulse place-items-center rounded-lg bg-admin-line/60 text-xs text-admin-soft motion-reduce:animate-none"
          >
            Uploading…
          </li>
        ))}

        {images.length + uploading < MAX_IMAGES && (
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="grid aspect-square w-full cursor-pointer place-items-center rounded-lg border-2 border-dashed border-admin-line text-center text-xs font-medium text-brand hover:border-brand hover:bg-brand-tint"
            >
              <span>
                <span className="block text-2xl leading-none">+</span>
                Add image
              </span>
            </button>
          </li>
        )}
      </ul>

      <input
        ref={inputRef}
        type="file"
        accept={TYPES.join(",")}
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose product images"
        onChange={(e) => add(e.target.files)}
      />
      <p className="mt-2 text-xs text-admin-soft">
        Up to {MAX_IMAGES} images, JPG, PNG or WebP, {MAX_MB} MB each. The main
        image is the one shoppers see first.
      </p>
    </div>
  );
};

export default ProductImages
