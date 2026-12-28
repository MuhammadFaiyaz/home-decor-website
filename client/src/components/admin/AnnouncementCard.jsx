const AnnouncementCard = ({ form, onChange }) => (
  <section className="space-y-3 rounded-2xl border border-[#e6ebf3] bg-surface p-5 shadow-xs">
    <div className="flex items-center justify-between">
      <h2 className="text-base font-semibold text-admin-ink">Announcement Bar</h2>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.announcementActive}
          onChange={(e) => onChange("announcementActive", e.target.checked)}
        />
        Active
      </label>
    </div>
    <input
      value={form.announcementText}
      onChange={(e) => onChange("announcementText", e.target.value)}
      placeholder="Free delivery on orders above ৳3,000"
      className="w-full rounded-xl border border-admin-line px-3 py-2 text-sm"
    />
  </section>
);

export default AnnouncementCard;
