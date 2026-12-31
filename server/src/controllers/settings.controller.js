import settingsModel from "../models/settings.model.js";
import catchAsync from "../utils/catchAsync.js";
import { getSettings } from "../utils/settings.js";
import { deleteImages, removedIds } from "../utils/imagekit.js";

// GET /settings  (public)
export const settingsSummaryController = catchAsync(async (_req, res) => {
  res.json({ success: true, data: { settings: await getSettings() } });
});

// PATCH /settings  (admin)
export const updateSettingsController = catchAsync(async (req, res) => {
  let settings = await settingsModel.findOne({ key: "default" });
  if (!settings) {
    settings = new settingsModel({ key: "default" });
  }

  const bannerIds = () =>
    (settings.heroBanners ?? []).map((b) => b.imagePublicId).filter(Boolean);

  const before = bannerIds();
  Object.assign(settings, req.body);
  await settings.save();

  // Delete replaced or removed images only after a successful save
  void deleteImages(removedIds(before, bannerIds()));
  
  res.json({ success: true, data: { settings } });
});
