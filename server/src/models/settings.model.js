import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    linkUrl: { type: String, default: "/shop" },
    isActive: { type: Boolean, default: true },
  },
  { _id: false },
);

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    deliveryInsideDhaka: { type: Number, default: 8000, min: 0 }, // paisa
    deliveryOutsideDhaka: { type: Number, default: 13000, min: 0 }, // paisa
    freeDeliveryThreshold: { type: Number, default: 0, min: 0 },
    hotline: { type: String, default: "" },
    announcementText: { type: String, default: "" },
    announcementActive: { type: Boolean, default: false },
    heroBanners: {
      type: [bannerSchema],
      default: [],
      validate: [(v) => v.length <= 5, "At most 5 banners"],
    },
  },
  { timestamps: true },
);

const settingsModel = mongoose.model("StoreSettings", settingsSchema);

export default settingsModel;
