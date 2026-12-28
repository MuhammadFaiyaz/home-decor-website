import settingsModel from "../models/settings.model.js";
import catchAsync from "../utils/catchAsync.js";

// GET /settings  (public)
export const settingsSummaryController = catchAsync(async (_req, res) => {
  let settings = await settingsModel
    .findOne({ key: "default" })
    .select("-__v")
    .lean();

  if (!settings) {
    const created = await settingsModel.create({ key: "default" });
    settings = created.toObject();
    delete settings.__v;
  }

  res.json({ success: true, data: { settings } });
});

// PATCH /settings  (admin)
export const updateSettingsController = catchAsync(async (req, res) => {
  let settings = await settingsModel.findOne({ key: "default" });
  if (!settings) {
    settings = new settingsModel({ key: "default" });
  }

  const { heroBanner, ...rest } = req.body;
  Object.assign(settings, rest);

  if (heroBanner) {
    settings.heroBanner = {
      ...(settings.heroBanner?.toObject?.() ?? settings.heroBanner ?? {}),
      ...heroBanner,
    };
  }

  await settings.save();
  res.json({ success: true, data: { settings } });
});
