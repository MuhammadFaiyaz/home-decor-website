import settingsModel from "../models/settings.model.js";

const query = { key: "default" };

export const getSettings = async () => {
  const found = await settingsModel.findOne(query).select("-__v").lean();
  if (found) return found;

  // First use only. Upsert is safe when two requests arrive together
  return settingsModel
    .findOneAndUpdate(query, { $setOnInsert: query }, { upsert: true, new: true })
    .select("-__v")
    .lean();
};