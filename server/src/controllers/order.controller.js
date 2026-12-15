import orderModel from "../models/order.model.js";
import productModel from "../models/product.model.js";
import AppError from "../utils/AppError.js";
import catchAsync from "../utils/catchAsync.js";
import { generateOrderNumber } from "../utils/orderNumber.js";
import { buildCartLines } from "../utils/cartLines.js";
import { courierFeeFor } from "../config/shipping.js";
import { ORDER_COOLDOWN_HOURS } from "../config/orderRules.js";

const PROBLEM = {
  unavailable: "is no longer available",
  soldOut: "is out of stock",
  reduced: "has limited stock",
};

// Give stock back (used when something fails halfway)
const release = (reserved) =>
  Promise.all(
    reserved.map((line) =>
      productModel.updateOne(
        { _id: line.productId },
        { $inc: { stock: line.qty } },
      ),
    ),
  );

// An order number is random, so on the rare duplicate we just try a new one
const createWithRetry = async (data) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await orderModel.create({
        ...data,
        orderNumber: generateOrderNumber(),
      });
    } catch (err) {
      if (err.code === 11000 && err.keyPattern?.orderNumber) continue;
      throw err;
    }
  }
  throw new AppError("Could not place the order, please try again", 500);
};

const HOUR = 60 * 60 * 1000;

// Milliseconds the customer still has to wait, or 0 if they may order now.
// A cancelled order does not count, so after an admin cancels, they can order again.
const cooldownLeft = async ({ phone, userId }) => {
  if (ORDER_COOLDOWN_HOURS <= 0) return;
  const recent = await orderModel
    .findOne({
      createdAt: { $gte: new Date(Date.now() - ORDER_COOLDOWN_HOURS * HOUR) },
      status: { $ne: "cancelled" },
      $or: [{ "customer.phone": phone }, ...(userId ? [{ user: userId }] : [])],
    })
    .sort({ createdAt: -1 })
    .select("createdAt")
    .lean();

  if (!recent) return 0;
  return recent.createdAt.getTime() + ORDER_COOLDOWN_HOURS * HOUR - Date.now();
};

const formatWait = (ms) => {
  const minutes = Math.ceil(ms / 60000);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(" ");
};

/* POST /orders  (public: guest or logged in)
 The browser sends only who, where and which products. Prices, stock and
 the courier fee are all decided here. */

export const createOrderController = catchAsync(async (req, res) => {
  const { customer, shippingAddress, items, idempotencyKey } = req.body;

  // The same checkout sent again (double click, retry): return the first order
  const existing = await orderModel.findOne({ idempotencyKey });
  if (existing) return res.json({ success: true, data: { order: existing } });

  // One order per customer in ORDER_COOLDOWN_HOURS (checked after the retry
  // check above, so a retried request still gets its first order back)
  const wait = await cooldownLeft({
    phone: customer.phone,
    userId: req.user?._id,
  });

  if (wait > 0) {
    throw new AppError(
      `You can place one order every ${ORDER_COOLDOWN_HOURS} hours. You can order again in ${formatWait(wait)} later. To change your existing order, please call us.`,
      429,
    );
  }

  const { lines, subtotal } = await buildCartLines(items);

  const problems = lines.filter((line) => line.status !== "ok");
  if (problems.length) {
    const error = new AppError("Some items in your cart have changed", 409);
    error.errors = problems.map((line) => ({
      field: line.productId,
      message: `${line.name ?? "An item"} ${PROBLEM[line.status]}`,
    }));
    throw error;
  }

  const courierFee = courierFeeFor(shippingAddress.district);

  // Take the stock first. The filter `stock >= qty` makes each decrease atomic,
  // so two shoppers can never buy the last unit together.
  const reserved = [];
  let order;
  try {
    for (const line of lines) {
      const updated = await productModel.findOneAndUpdate(
        { _id: line.productId, isActive: true, stock: { $gte: line.qty } },
        { $inc: { stock: -line.qty } },
      );
      if (!updated)
        throw new AppError(`${line.name} just went out of stock`, 409);
      reserved.push(line);
    }

    order = await createWithRetry({
      user: req.user?._id ?? null,
      customer,
      shippingAddress,
      items: lines.map((l) => ({
        product: l.productId,
        name: l.name,
        slug: l.slug,
        image: l.image,
        price: l.price,
        qty: l.qty,
      })),
      subtotal,
      courierFee,
      total: subtotal + courierFee,
      idempotencyKey,
      statusHistory: [{ status: "pending" }],
    });
  } catch (err) {
    await release(reserved);

    // Two identical requests ran at the same time: the other one won
    if (err.code === 11000 && err.keyPattern?.idempotencyKey) {
      const first = await orderModel.findOne({ idempotencyKey });
      if (first) return res.json({ success: true, data: { order: first } });
    }
    throw err;
  }

  res.status(201).json({ success: true, data: { order } });
});

// GET /orders/my  (signed in)
export const listMyOrdersController = catchAsync(async (req, res) => {
  const { page, limit, status } = req.validated.query;
  const filter = { user: req.user._id, ...(status && { status }) };

  const [orders, total] = await Promise.all([
    orderModel
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-statusHistory -__v") // the list does not need the history
      .lean(),
    orderModel.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { orders },
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

// GET /orders/my/:orderNumber  (signed in, own orders only)
export const getMyOrderController = catchAsync(async (req, res) => {
  // Someone else's order number gives 404, the same as a missing one
  const order = await orderModel.findOne({
    orderNumber: req.validated.params.orderNumber,
    user: req.user._id,
  });
  if (!order) throw new AppError("Order not found", 404);

  res.json({ success: true, data: { order } });
});

// POST /orders/track  { orderNumber, phone }  (public)
// A POST, so the phone number never appears in a URL or a log.
export const trackOrderController = catchAsync(async (req, res) => {
  const { orderNumber, phone } = req.body;

  const order = await orderModel
    .findOne({
      orderNumber,
      "customer.phone": phone,
    })
    .select("-user -idempotencyKey -__v");

  // Same answer whether the number or the phone is wrong: nothing to guess from
  if (!order) {
    throw new AppError(
      "No order found with this order number and phone number",
      404,
    );
  }

  res.json({ success: true, data: { order } });
});
