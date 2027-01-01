import { Megaphone } from "lucide-react";
import {
  cardClass,
  cardHeadClass,
  fieldClass,
  iconClass,
  titleClass,
} from "./formStyles.js";

const AnnouncementCard = ({ form, onChange }) => (
  <section className={cardClass}>
    <div className={cardHeadClass}>
      <h2 className={titleClass}>
        <span className={iconClass}>
          <Megaphone className="size-4" aria-hidden="true" />
        </span>
        Announcement bar
      </h2>

      {/* A checkbox drawn as a switch */}
      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-admin-soft">
        Active
        <input
          type="checkbox"
          checked={form.announcementActive}
          onChange={(e) => onChange("announcementActive", e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className="relative h-5 w-9 rounded-full bg-admin-line transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40"
        />
      </label>
    </div>

    <div className="p-4">
      <input
        aria-label="Announcement text"
        value={form.announcementText}
        onChange={(e) => onChange("announcementText", e.target.value)}
        placeholder="Free delivery on orders above ৳3,000"
        className={fieldClass}
      />
    </div>
  </section>
);

export default AnnouncementCard;