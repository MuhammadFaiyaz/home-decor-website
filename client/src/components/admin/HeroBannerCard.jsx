import { useState } from "react";
import toast from "react-hot-toast";
import {
  ArrowUp,
  ImagePlus,
  Images,
  Plus,
  Trash2,
} from "lucide-react";
import { uploadImage } from "../../api/upload.api.js";
import {
  cardClass,
  cardHeadClass,
  fieldClass,
  iconClass,
  titleClass,
} from "./formStyles.js";

const MAX_BANNERS = 5;
const MAX_MB = 5;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const actionClass =
  "inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold transition-colors disabled:opacity-50";

const HeroBannerCard = ({ banners, onChange, onBusyChange }) => {
  const [busyKey, setBusyKey] = useState(null);

  const update = (key, changes) =>
    onChange((list) =>
      list.map((b) => (b._key === key ? { ...b, ...changes } : b)),
    );

  const add = () =>
    onChange((list) => [
      ...list,
      {
        _key: crypto.randomUUID(),
        title: "",
        subtitle: "",
        imageUrl: "",
        imagePublicId: "",
        linkUrl: "/shop",
        isActive: true,
      },
    ]);

  const moveUp = (index) =>
    onChange((list) => {
      const next = [...list];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });

  const upload = async (key, file) => {
    if (!file) return;
    if (!TYPES.includes(file.type) || file.size > MAX_MB * 1024 * 1024) {
      toast.error(`Use a JPG, PNG or WebP image up to ${MAX_MB} MB`);
      return;
    }
    setBusyKey(key);
    onBusyChange(true);
    try {
      const { url, publicId } = await uploadImage(file, "/banners");
      update(key, { imageUrl: url, imagePublicId: publicId });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyKey(null);
      onBusyChange(false);
    }
  };

  return (
    <section className={cardClass}>
      <div className={cardHeadClass}>
        <h2 className={titleClass}>
          <span className={iconClass}>
            <Images className="size-4" aria-hidden="true" />
          </span>
          Homepage banners
        </h2>
        <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-bold text-white">
          {banners.length}/{MAX_BANNERS}
        </span>
      </div>

      <div className="flex flex-col gap-3 p-3 md:p-4">
        {banners.map((b, i) => (
          <div
            key={b._key}
            className="min-w-0 overflow-hidden rounded-xl border border-admin-line"
          >
            {/* grid-cols-1 keeps the column inside the card on phones */}
            <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2">
              <label className="group relative block h-36 min-w-0 cursor-pointer overflow-hidden rounded-[10px] border border-dashed border-admin-line bg-[#f8fafd] focus-within:ring-2 focus-within:ring-brand/40 md:h-full md:min-h-36">
                {b.imageUrl && (
                  <img
                    src={b.imageUrl}
                    alt={`Banner ${i + 1}`}
                    className="absolute inset-0 size-full object-cover"
                  />
                )}
                <span
                  className={
                    b.imageUrl
                      ? "absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-lg bg-black/65 px-2.5 py-1.5 text-xs font-semibold text-white"
                      : "absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-3 text-center text-xs font-semibold text-brand"
                  }
                >
                  <ImagePlus className="size-4" aria-hidden="true" />
                  {busyKey === b._key
                    ? "Uploading…"
                    : b.imageUrl
                      ? "Change image"
                      : "Upload banner (wide works best)"}
                </span>
                <input
                  type="file"
                  accept={TYPES.join(",")}
                  disabled={busyKey !== null}
                  onChange={(e) => {
                    upload(b._key, e.target.files[0]);
                    e.target.value = "";
                  }}
                  className="sr-only"
                />
              </label>

              <div className="flex min-w-0 flex-col gap-2">
                <input
                  aria-label="Banner title"
                  placeholder="Banner title"
                  maxLength={120}
                  value={b.title}
                  onChange={(e) => update(b._key, { title: e.target.value })}
                  className={fieldClass}
                />
                <input
                  aria-label="Banner subtitle"
                  placeholder="Banner subtitle"
                  maxLength={240}
                  value={b.subtitle}
                  onChange={(e) => update(b._key, { subtitle: e.target.value })}
                  className={fieldClass}
                />
                <input
                  aria-label="Target link"
                  placeholder="Target link (e.g. /shop)"
                  value={b.linkUrl}
                  onChange={(e) => update(b._key, { linkUrl: e.target.value })}
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="flex divide-x divide-admin-line border-t border-admin-line">
              <label className={`${actionClass} text-admin-text`}>
                <input
                  type="checkbox"
                  checked={b.isActive}
                  onChange={(e) =>
                    update(b._key, { isActive: e.target.checked })
                  }
                  className="size-4 accent-brand"
                />
                Show
              </label>
              {i > 0 && (
                <button
                  type="button"
                  onClick={() => moveUp(i)}
                  className={`${actionClass} text-brand hover:bg-brand-soft`}
                >
                  <ArrowUp className="size-4" aria-hidden="true" />
                  Move up
                </button>
              )}
              <button
                type="button"
                disabled={busyKey !== null}
                onClick={() =>
                  onChange((l) => l.filter((x) => x._key !== b._key))
                }
                className={`${actionClass} text-danger hover:bg-danger-soft`}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>
        ))}

        {banners.length < MAX_BANNERS && (
          <button
            type="button"
            onClick={add}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-brand/50 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add banner
          </button>
        )}
      </div>
    </section>
  );
};

export default HeroBannerCard;