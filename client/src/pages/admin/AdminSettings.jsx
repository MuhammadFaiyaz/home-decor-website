import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import AnnouncementCard from "../../components/admin/AnnouncementCard.jsx";
import DeliverySettingsCard from "../../components/admin/DeliverySettingsCard.jsx";
import HeroBannerCard from "../../components/admin/HeroBannerCard.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Button from "../../components/ui/Button.jsx";
import { useSettings, useUpdateSettings } from "../../hooks/useSettings.js";
import { paisaToTaka, takaToPaisa } from "../../utils/money.js";

const toForm = (s) => ({
  deliveryInsideDhaka: paisaToTaka(s.deliveryInsideDhaka),
  deliveryOutsideDhaka: paisaToTaka(s.deliveryOutsideDhaka),
  freeDeliveryThreshold: paisaToTaka(s.freeDeliveryThreshold),
  hotline: s.hotline ?? "",
  announcementText: s.announcementText ?? "",
  announcementActive: Boolean(s.announcementActive),
  heroBanners: (s.heroBanners ?? []).map((b) => ({
    ...b,
    _key: crypto.randomUUID(),
  })),
});

const AdminSettings = () => {
  const { data, isError, refetch } = useSettings();
  const mutation = useUpdateSettings();
  const [form, setForm] = useState(null); // null until real data arrives
  const [uploading, setUploading] = useState(false);

  // Fill once: a background refetch must not wipe what the admin is typing
  useEffect(() => {
    if (data && !form) setForm(toForm(data));
  }, [data, form]);

  if (!form) {
    return isError ? (
      <Alert variant="error" title="Could not load settings">
        <Button variant="ghost" onClick={() => refetch()}>
          Try again
        </Button>
      </Alert>
    ) : (
      <p role="status" className="text-sm text-admin-soft">
        Loading settings…
      </p>
    );
  }

  const setField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));
  const setBanners = (change) =>
    setForm((prev) => ({ ...prev, heroBanners: change(prev.heroBanners) }));

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(
      {
        ...form,
        deliveryInsideDhaka: takaToPaisa(form.deliveryInsideDhaka),
        deliveryOutsideDhaka: takaToPaisa(form.deliveryOutsideDhaka),
        freeDeliveryThreshold: takaToPaisa(form.freeDeliveryThreshold),
      },
      { onSuccess: (saved) => setForm(toForm(saved)) },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-4">
      <title>Store Settings | Admin</title>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-admin-ink md:text-3xl">
            Store Settings
          </h1>
          <p className="text-sm text-admin-soft">
            Delivery fees, announcement bar, and homepage banners.
          </p>
        </div>
        <Button
          type="submit"
          shape="square"
          size="xs"
          className="w-full sm:w-auto lg:h-12 lg:px-5"
          loading={mutation.isPending}
          disabled={uploading}
        >
          <Save className="size-4" aria-hidden="true" />
          Save changes
        </Button>
      </div>

      <DeliverySettingsCard form={form} onChange={setField} />
      <AnnouncementCard form={form} onChange={setField} />
      <HeroBannerCard
        banners={form.heroBanners}
        onChange={setBanners}
        onBusyChange={setUploading}
      />
    </form>
  );
};

export default AdminSettings;
