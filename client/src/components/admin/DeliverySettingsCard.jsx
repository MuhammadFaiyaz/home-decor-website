import { Truck } from "lucide-react";
import {
  cardClass,
  cardHeadClass,
  fieldClass,
  iconClass,
  labelClass,
  titleClass,
} from "./formStyles.js";

const AMOUNTS = [
  { key: "deliveryInsideDhaka", label: "Inside Dhaka (৳)" },
  { key: "deliveryOutsideDhaka", label: "Outside Dhaka (৳)" },
  {
    key: "freeDeliveryThreshold",
    label: "Free delivery above (৳)",
    hint: "0 means no free delivery",
  },
];

const DeliverySettingsCard = ({ form, onChange }) => (
  <section className={cardClass}>
    <div className={cardHeadClass}>
      <h2 className={titleClass}>
        <span className={iconClass}>
          <Truck className="size-4" aria-hidden="true" />
        </span>
        Delivery and contact
      </h2>
    </div>

    <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
      {AMOUNTS.map(({ key, label, hint }) => (
        <label key={key} className="block min-w-0">
          <span className={labelClass}>{label}</span>
          <input
            type="number"
            min={0}
            required
            value={form[key]}
            onChange={(e) => onChange(key, e.target.value)}
            className={fieldClass}
          />
          {hint && (
            <span className="mt-1 block text-xs text-admin-soft">{hint}</span>
          )}
        </label>
      ))}

      <label className="block min-w-0 sm:col-span-3">
        <span className={labelClass}>Hotline / WhatsApp</span>
        <input
          value={form.hotline}
          onChange={(e) => onChange("hotline", e.target.value)}
          placeholder="+8801XXXXXXXXX"
          className={fieldClass}
        />
      </label>
    </div>
  </section>
);

export default DeliverySettingsCard;