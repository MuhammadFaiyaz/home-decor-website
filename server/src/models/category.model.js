import mongoose from "mongoose";
import imageSchema from "./image.schema.js";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      immutable: true, // never changes after creation
    },
    description: { type: String, trim: true, maxlength: 500 },
    image: imageSchema,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// Case-insensitive unique name
categorySchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);

categorySchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const categoryModel = mongoose.model('Category', categorySchema);
export default categoryModel