import orderModel from "../models/order.model.js";
import AppError from "../utils/AppError.js";
import catchAsync from "../utils/catchAsync.js";
import { generateOrderNumber } from "../utils/orderNumber.js";
import { buildCartLines } from "../utils/cartLines.js";
import { courierFeeFor } from "../config/shipping.js";
import { ORDER_COOLDOWN_HOURS } from "../config/orderRules.js";
import {
  CANCEL_REASONS,
  CANCELLABLE,
  REMOVABLE,
  STATUS_FLOW,
} from "../config/orderRules.js";
import { ORDER_STATUSES } from "../models/order.model.js";
import { dhakaDayStart, dhakaNextDayStart } from "../utils/dates.js";
import {
  giveStock,
  logMovements,
  restoreOrderStock,
  takeStock,
} from "../utils/stock.js";
import { getSettings } from "../utils/settings.js";

const PROBLEM = {
  unavailable: "is no longer available",
  soldOut: "is out of stock",
  reduced: "has limited stock",
};

// Give stock back (used when something fails halfway)
const release = (reserved) =>
  Promise.all(reserved.map((line) => giveStock(line.productId, line.qty)));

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
  const {
    customer,
    shippingAddress,
    items,
    idempotencyKey,
    expectedCourierFee,
    expectedSubtotal,
  } = req.body;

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
      `You can place one order every ${ORDER_COOLDOWN_HOURS} hours. You can order again in ${formatWait(wait)}. To change your existing order, please call us.`,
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

  // Product prices may have changed since the shopper opened checkout
  if (subtotal !== expectedSubtotal) {
    const message = "Some prices have changed. Please check your cart.";
    const error = new AppError(message, 409);
    error.errors = [{ field: "subtotal", message }];
    throw error;
  }

  const courierFee = courierFeeFor(
    shippingAddress.district,
    subtotal,
    await getSettings(),
  );

  // Never charge more (or less) than the shopper saw
  if (courierFee !== expectedCourierFee) {
    const message =
      "Delivery charge has changed. Please check the new total and place the order again.";
    const error = new AppError(message, 409);
    error.errors = [{ field: "courierFee", message }];
    throw error;
  }

  // Take the stock first. The filter `stock >= qty` makes each decrease atomic,
  // so two shoppers can never buy the last unit together.
  const reserved = [];
  let order;
  try {
    for (const line of lines) {
      const updated = await takeStock(line.productId, line.qty, {
        activeOnly: true,
      });
      if (!updated)
        throw new AppError(`${line.name} just went out of stock`, 409);
      reserved.push({ ...line, after: updated.stock });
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

  await logMovements(
    reserved.map((line) => ({
      product: line.productId,
      productName: line.name,
      change: -line.qty,
      before: line.after + line.qty,
      after: line.after,
      reason: "order_placed",
      order: order._id,
      orderNumber: order.orderNumber,
      by: req.user?._id ?? null,
    })),
  );

  res.status(201).json({ success: true, data: { order } });
});

// ------------ Admin ------------
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /orders/admin/list  (admin)
export const adminListOrdersController = catchAsync(async (req, res) => {
  const { page, limit, status, q, from, to } = req.validated.query;
  const filter = {};
  if (status) filter.status = status;

  if (q) {
    const term = escapeRegex(q);
    // 8801712... and +8801712... are stored as 01712...
    const phone = escapeRegex(
      q.replace(/[\s-]/g, "").replace(/^(\+88|88)(?=01)/, ""),
    );
    filter.$or = [
      { orderNumber: { $regex: term, $options: "i" } },
      { "customer.name": { $regex: term, $options: "i" } },
      { "customer.phone": { $regex: phone } },
    ];
  }

  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = dhakaDayStart(from);
    if (to) filter.createdAt.$lt = dhakaNextDayStart(to);
  }

  const [orders, total] = await Promise.all([
    orderModel
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-statusHistory -idempotencyKey -__v")
      .lean(),
    orderModel.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { orders },
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

// GET /orders/admin/stats  (admin)
export const adminOrderStatsController = catchAsync(async (req, res) => {
  const rows = await orderModel.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]));
  for (const row of rows) if (row._id in counts) counts[row._id] = row.count;

  const all = Object.values(counts).reduce((sum, n) => sum + n, 0);
  res.json({ success: true, data: { counts, all } });
});

// GET /orders/admin/:id  (admin, with internal notes)
export const adminGetOrderController = catchAsync(async (req, res) => {
  const order = await orderModel
    .findById(req.validated.params.id)
    .select("+adminNotes");
  if (!order) throw new AppError("Order not found", 404);

  res.json({ success: true, data: { order } });
});

// PATCH /orders/admin/:id/status  (admin)
// One step forward or one step back along pending, confirmed, delivered.
export const setOrderStatusController = catchAsync(async (req, res) => {
  const { id } = req.validated.params;
  const target = req.body.status;

  const current = await orderModel.findById(id).select("status");
  if (!current) throw new AppError("Order not found", 404);

  const from = STATUS_FLOW.indexOf(current.status);
  const to = STATUS_FLOW.indexOf(target);

  if (from === -1)
    throw new AppError("A cancelled order cannot change status", 409);

  if (Math.abs(from - to) !== 1)
    throw new AppError(
      `Cannot change from ${current.status} to ${target}`,
      409,
    );

  const set = { status: target };
  const entry = { status: target, by: req.user._id };
  const update = { $set: set, $push: { statusHistory: entry } };

  if (to < from) entry.note = "Moved back by admin";
  if (target === "delivered") {
    // Cash on Delivery: delivered means the cash was collected
    set.deliveredAt = new Date();
    set.paymentStatus = "paid";
  }
  if (current.status === "delivered") {
    set.paymentStatus = "pending";
    update.$unset = { deliveredAt: "" };
  }

  // The status in the filter makes this atomic: if the order changed in the meantime, nothing is written
  const order = await orderModel.findOneAndUpdate(
    { _id: id, status: current.status },
    update,
    { new: true },
  );
  if (!order) {
    throw new AppError(
      "This order was just changed by someone else. Reload and try again.",
      409,
    );
  }

  res.json({ success: true, data: { order } });
});

export const cancelOrderController = catchAsync(async (req, res) => {
  const { id } = req.validated.params;
  const { reason, note } = req.body;

  const text = [CANCEL_REASONS[reason], note].filter(Boolean).join(": ");
  const order = await orderModel.findOneAndUpdate(
    { _id: id, status: { $in: CANCELLABLE } },
    {
      $set: { status: "cancelled", cancelReason: reason },
      $push: {
        statusHistory: { status: "cancelled", by: req.user._id, note: text },
      },
    },
    { new: true },
  );

  if (!order) {
    const exists = await orderModel.exists({ _id: id });
    if (!exists) throw new AppError("Order not found", 404);
    throw new AppError(
      "Only a pending or confirmed order can be cancelled",
      409,
    );
  }

  await restoreOrderStock(order, {
    reason: "order_cancelled",
    by: req.user._id,
  });

  res.json({ success: true, data: { order } });
});

// POST /orders/admin/:id/notes  (admin, never shown to customers)
export const addOrderNoteController = catchAsync(async (req, res) => {
  const { id } = req.validated.params;

  // "adminNotes.49 does not exist" keeps the list at 50 notes at most
  const order = await orderModel
    .findOneAndUpdate(
      { _id: id, "adminNotes.49": { $exists: false } },
      {
        $push: {
          adminNotes: {
            text: req.body.text,
            by: req.user._id,
            byName: req.user.name,
          },
        },
        $inc: { noteCount: 1 },
      },
      { new: true },
    )
    .select("+adminNotes");

  if (!order) {
    const exists = await orderModel.exists({ _id: id });
    if (!exists) throw new AppError("Order not found", 404);
    throw new AppError("This order already has 50 notes", 409);
  }

  res.status(201).json({ success: true, data: { notes: order.adminNotes } });
});

// DELETE /orders/admin/:id?confirm=PUR-...  (admin, permanent)
export const removeOrderController = catchAsync(async (req, res) => {
  const { id } = req.validated.params;
  const { confirm } = req.validated.query;

  const order = await orderModel.findOneAndDelete({
    _id: id,
    orderNumber: confirm,
    status: { $in: REMOVABLE },
  });

  if (!order) {
    const found = await orderModel.findById(id).select("orderNumber");
    if (!found) throw new AppError("Order not found", 404);
    if (found.orderNumber !== confirm) {
      throw new AppError("Order number does not match", 400);
    }
    throw new AppError("A delivered order cannot be removed", 409);
  }

  // A cancelled order already gave its stock back. An active one must not lose it.
  if (CANCELLABLE.includes(order.status)) {
    await restoreOrderStock(order, {
      reason: "order_removed",
      by: req.user._id,
    });
  }

  res.json({ success: true, message: "Order removed" });
});
