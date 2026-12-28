import settingsModel from "../models/settings.model.js";

export const getSettingsController = async (_req, res, next) => {
  try {
    let settings = await settingsModel.findOne({ key: "default" });
    if (!settings) {
      settings = await settingsModel.create({ key: "default" });
    }
    res.json({ success: true, data: { settings } });
  } catch (err) {
    next(err);
  }
};

export const updateSettingsController = async (req, res, next) => {
  try {
    const settings = await settingsModel.findOneAndUpdate(
      { key: "default" },
      { $set: req.body },
      { new: true, upsert: true, runValidators: true },
    );
    res.json({ success: true, data: { settings } });
  } catch (err) {
    next(err);
  }
};
