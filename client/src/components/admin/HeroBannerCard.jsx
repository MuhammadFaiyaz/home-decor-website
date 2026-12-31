import { useState } from "react";
import toast from "react-hot-toast";
import { uploadImage } from "../../api/upload.api.js";

const MAX_BANNERS = 5;
const MAX_MB = 5;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const field = "rounded-xl border border-admin-line px-3 py-2 text-sm";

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
    <section className="flex flex-col gap-4 rounded-2xl border border-[#e6ebf3] bg-surface p-5 shadow-xs">
      <h2 className="text-base font-semibold text-admin-ink">
        Homepage banners ({banners.length}/{MAX_BANNERS})
      </h2>

      {banners.map((b, i) => (
        <div
          key={b._key}
          className="grid gap-3 rounded-xl border border-admin-line p-3 sm:grid-cols-2"
        >
          {b.imageUrl && (
            <img
              src={b.imageUrl}
              alt={`Banner ${i + 1}`}
              className="h-32 w-full rounded-lg object-cover sm:col-span-2"
            />
          )}
          <label className="text-sm text-admin-soft sm:col-span-2">
            {busyKey === b._key ? "Uploading…" : "Banner image (wide works best)"}
            <input
              type="file"
              accept={TYPES.join(",")}
              disabled={busyKey !== null}
              onChange={(e) => {
                upload(b._key, e.target.files[0]);
                e.target.value = "";
              }}
              className="mt-1 block text-sm"
            />
          </label>
          <input
            aria-label="Banner title"
            placeholder="Banner title"
            maxLength={120}
            value={b.title}
            onChange={(e) => update(b._key, { title: e.target.value })}
            className={field}
          />
          <input
            aria-label="Banner subtitle"
            placeholder="Banner subtitle"
            maxLength={240}
            value={b.subtitle}
            onChange={(e) => update(b._key, { subtitle: e.target.value })}
            className={field}
          />
          <input
            aria-label="Target link"
            placeholder="Target link (e.g. /shop)"
            value={b.linkUrl}
            onChange={(e) => update(b._key, { linkUrl: e.target.value })}
            className={field}
          />
          <div className="flex items-center gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={b.isActive}
                onChange={(e) => update(b._key, { isActive: e.target.checked })}
              />
              Show
            </label>
            {i > 0 && (
              <button type="button" onClick={() => moveUp(i)} className="text-brand">
                Move up
              </button>
            )}
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() => onChange((l) => l.filter((x) => x._key !== b._key))}
              className="text-danger disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        </div>
      ))}

      {banners.length < MAX_BANNERS && (
        <button
          type="button"
          onClick={add}
          className="rounded-xl border-2 border-dashed border-admin-line py-3 text-sm font-semibold text-brand"
        >
          + Add banner
        </button>
      )}
    </section>
  );
};

export default HeroBannerCard;