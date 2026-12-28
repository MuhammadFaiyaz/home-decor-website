import { useEffect, useState } from "react";
import AnnouncementCard from "../../components/admin/AnnouncementCard.jsx";
import DeliverySettingsCard from "../../components/admin/DeliverySettingsCard.jsx";
import HeroBannerCard from "../../components/admin/HeroBannerCard.jsx";
import { useSettings, useUpdateSettings } from "../../hooks/useSettings.js";

const initialState = {
  deliveryInsideDhaka: 70,
  deliveryOutsideDhaka: 130,
  freeDeliveryThreshold: 0,
  hotline: "",
  announcementText: "",
  announcementActive: false,
  heroBanner: {
    title: "",
    subtitle: "",
    imageUrl: "",
    linkUrl: "/products",
    isActive: true,
  },
};

const AdminSettings = () => {
  const { data } = useSettings();
  const mutation = useUpdateSettings();
  const [form, setForm] = useState(initialState);

  useEffect(() => {
    if (data) {
      setForm({
        ...initialState,
        ...data,
        heroBanner: { ...initialState.heroBanner, ...(data.heroBanner || {}) },
      });
    }
  }, [data]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setBannerField = (key, value) =>
    setForm((prev) => ({
      ...prev,
      heroBanner: { ...prev.heroBanner, [key]: value },
    }));

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <title>Store Settings | Admin</title>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-admin-ink md:text-3xl">
            Store Settings
          </h1>
          <p className="text-sm text-admin-soft">
            Delivery fees, announcement bar, and homepage hero banner.
          </p>
        </div>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60"
        >
          {mutation.isPending ? "Saving..." : "Save changes"}
        </button>
      </div>

      <DeliverySettingsCard form={form} onChange={setField} />
      <AnnouncementCard form={form} onChange={setField} />
      <HeroBannerCard banner={form.heroBanner} onChange={setBannerField} />
    </form>
  );
};

export default AdminSettings;
