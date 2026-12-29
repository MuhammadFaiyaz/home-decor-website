const DeliverySettingsCard = ({ form, onChange }) => (
  <section className="grid gap-4 rounded-2xl border border-[#e6ebf3] bg-surface p-5 shadow-xs sm:grid-cols-3">
    <label className="space-y-1 text-sm">
      <span className="font-medium text-admin-ink">Inside Dhaka (৳)</span>
      <input
        type="number"
        min={0}
        value={form.deliveryInsideDhaka}
        onChange={(e) =>
          onChange("deliveryInsideDhaka", Number(e.target.value))
        }
        className="w-full rounded-xl border border-admin-line px-3 py-2"
      />
    </label>
    <label className="space-y-1 text-sm">
      <span className="font-medium text-admin-ink">Outside Dhaka (৳)</span>
      <input
        type="number"
        min={0}
        value={form.deliveryOutsideDhaka}
        onChange={(e) =>
          onChange("deliveryOutsideDhaka", Number(e.target.value))
        }
        className="w-full rounded-xl border border-admin-line px-3 py-2"
      />
    </label>
    <label className="space-y-1 text-sm">
      <span className="font-medium text-admin-ink">
        Free delivery above (৳)
      </span>
      <input
        type="number"
        min={0}
        value={form.freeDeliveryThreshold}
        onChange={(e) =>
          onChange("freeDeliveryThreshold", Number(e.target.value))
        }
        className="w-full rounded-xl border border-admin-line px-3 py-2"
      />
      <p className="text-xs text-admin-soft">0 means no free delivery</p>
    </label>
    <label className="space-y-1 text-sm sm:col-span-3">
      <span className="font-medium text-admin-ink">Hotline / WhatsApp</span>
      <input
        value={form.hotline}
        onChange={(e) => onChange("hotline", e.target.value)}
        placeholder="+8801XXXXXXXXX"
        className="w-full rounded-xl border border-admin-line px-3 py-2"
      />
    </label>
  </section>
);

export default DeliverySettingsCard;
