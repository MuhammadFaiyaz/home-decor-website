import mongoose from "mongoose";
import imageSchema from "./image.schema.js";

const wholeNumber = {
  validator: Number.isInteger,
  message: "{PATH} must be a whole number",
};

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true,
      immutable: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },

    // Money is stored in paisa (integer): 149900 = BDT 1,499
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
      validate: wholeNumber,
    },

    // Original price before discount (optional, shown struck through)
    compareAtPrice: {
      type: Number,
      min: 0,
      validate: [
        wholeNumber,
        {
          validator: function (value) {
            return value == null || value > this.price;
          },
          message: "Original price must be higher than the price",
        },
      ],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    images: { type: [imageSchema], default: [] },
    stock: { type: Number, min: 0, default: 0, validate: wholeNumber },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
    },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Indexes match the queries we run (listing, filtering, search)
productSchema.index({ isActive: 1, category: 1, price: 1 });
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index(
  { name: "text", description: "text" },
  { weights: { name: 5, description: 1 } },
);
productSchema.index({isActive:1, isFeatured:1, createdAt:-1 })
productSchema.index({ isActive: 1, stock: 1 }); // low-stock list

productSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const productModel = mongoose.model("Product", productSchema);
export default productModel;
