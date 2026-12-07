import { buildCartLines } from "../utils/cartLines.js";
import catchAsync from "../utils/catchAsync.js";

// POST /cart/quote  { items: [{ productId, qty }] }   (public)
// Every price and stock number in the answer comes from the database.
export const quoteCartController = catchAsync(async (req, res) => {
  const { lines, subtotal } = await buildCartLines(req.body.items);
  res.json({ success: true, data: { lines, subtotal } });
});