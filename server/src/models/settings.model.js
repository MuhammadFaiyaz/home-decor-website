import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    linkUrl: { type: String, default: "/products" },
    isActive: { type: Boolean, default: true },
  },
  { _id: false },
);

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    deliveryInsideDhaka: { type: Number, default: 70, min: 0 },
    deliveryOutsideDhaka: { type: Number, default: 130, min: 0 },
    freeDeliveryThreshold: { type: Number, default: 0, min: 0 },
    hotline: { type: String, default: "" },
    announcementText: { type: String, default: "" },
    announcementActive: { type: Boolean, default: false },
    heroBanner: { type: bannerSchema, default: () => ({}) },
  },
  { timestamps: true },
);

const settingsModel = mongoose.model("StoreSettings", settingsSchema);

export default settingsModel;
