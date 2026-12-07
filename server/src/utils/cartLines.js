import categoryModel from "../models/category.model.js";
import productModel from "../models/product.model.js";

// Shared by /cart/quote and /orders so price and stock rules live in one place.
// items: [{ productId, qty }]  →  { lines, subtotal }
export const buildCartLines = async (items) => {
  const wanted = new Map();
  for (const { productId, qty } of items) {
    // The same product listed twice becomes one line
    wanted.set(productId, Math.min((wanted.get(productId) ?? 0) + qty, 100));
  }

  const activeCategories = await categoryModel
    .find({ isActive: true })
    .distinct("_id");

  const products = await productModel
    .find({
      _id: { $in: [...wanted.keys()] },
      isActive: true,
      category: { $in: activeCategories },
    })
    .select("name slug price compareAtPrice stock images")
    .lean();

  const byId = new Map(products.map((p) => [String(p._id), p]));

  const lines = [...wanted].map(([productId, requested]) => {
    const product = byId.get(productId);
    if (!product) return { productId, status: "unavailable" };

    const stock = Number.isInteger(product.stock) ? product.stock : 0;
    const qty = Math.min(requested, stock);
    const status = stock <= 0 ? "soldOut" : qty < requested ? "reduced" : "ok";

    return {
      productId,
      slug: product.slug,
      name: product.name,
      image: product.images?.[0]?.url ?? null,
      price: product.price, // paisa
      compareAtPrice: product.compareAtPrice ?? null,
      stock,
      qty,
      status,
    };
  });

  const subtotal = lines.reduce(
    (sum, line) => sum + (line.qty ? line.price * line.qty : 0),
    0,
  );

  return { lines, subtotal };
};