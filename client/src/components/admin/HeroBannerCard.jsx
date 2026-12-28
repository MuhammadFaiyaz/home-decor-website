const HeroBannerCard = ({ banner, onChange }) => (
  <section className="grid gap-3 rounded-2xl border border-[#e6ebf3] bg-surface p-5 shadow-xs sm:grid-cols-2">
    <div className="flex items-center justify-between sm:col-span-2">
      <h2 className="text-base font-semibold text-admin-ink">Homepage Hero Banner</h2>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={banner.isActive}
          onChange={(e) => onChange("isActive", e.target.checked)}
        />
        Show banner
      </label>
    </div>
    <input
      placeholder="Banner title"
      value={banner.title}
      onChange={(e) => onChange("title", e.target.value)}
      className="rounded-xl border border-admin-line px-3 py-2 text-sm"
    />
    <input
      placeholder="Banner subtitle"
      value={banner.subtitle}
      onChange={(e) => onChange("subtitle", e.target.value)}
      className="rounded-xl border border-admin-line px-3 py-2 text-sm"
    />
    <input
      placeholder="Image URL"
      value={banner.imageUrl}
      onChange={(e) => onChange("imageUrl", e.target.value)}
      className="rounded-xl border border-admin-line px-3 py-2 text-sm"
    />
    <input
      placeholder="Target link (e.g. /products)"
      value={banner.linkUrl}
      onChange={(e) => onChange("linkUrl", e.target.value)}
      className="rounded-xl border border-admin-line px-3 py-2 text-sm"
    />
  </section>
);

export default HeroBannerCard;
