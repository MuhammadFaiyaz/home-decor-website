import couponModel from "../models/coupon.model.js";
import AppError from "../utils/AppError.js";
import catchAsync from "../utils/catchAsync.js";

// GET /coupons  (admin)
export const listCouponsController = catchAsync(async (_req, res) => {
  const coupons = await couponModel
    .find()
    .sort({ createdAt: -1, _id: -1 })
    .select("-__v")
    .lean();

  res.json({ success: true, data: { coupons } });
});

// GET /coupons/:id  (admin)
export const getCouponController = catchAsync(async (req, res) => {
  const coupon = await couponModel
    .findById(req.validated.params.id)
    .select("-__v")
    .lean();
  if (!coupon) throw new AppError("Coupon not found", 404);

  res.json({ success: true, data: { coupon } });
});

// POST /coupons  (admin)
export const createCouponController = catchAsync(async (req, res) => {
  const exists = await couponModel.exists({ code: req.body.code });
  if (exists) throw new AppError("Coupon code already exists", 409);

  const coupon = await couponModel.create(req.body);
  res.status(201).json({ success: true, data: { coupon } });
});

// PATCH /coupons/:id  (admin)
export const updateCouponController = catchAsync(async (req, res) => {
  const coupon = await couponModel.findById(req.validated.params.id);
  if (!coupon) throw new AppError("Coupon not found", 404);

  if (req.body.code && req.body.code !== coupon.code) {
    const taken = await couponModel.exists({
      code: req.body.code,
      _id: { $ne: coupon._id },
    });
    if (taken) throw new AppError("Coupon code already exists", 409);
  }

  Object.assign(coupon, req.body);

  if (coupon.type === "percentage" && coupon.value > 100) {
    throw new AppError("Percentage discount cannot exceed 100", 400);
  }

  await coupon.save();
  res.json({ success: true, data: { coupon } });
});

// DELETE /coupons/:id  (admin)
export const deleteCouponController = catchAsync(async (req, res) => {
  const coupon = await couponModel.findByIdAndDelete(req.validated.params.id);
  if (!coupon) throw new AppError("Coupon not found", 404);

  res.json({ success: true, message: "Coupon deleted" });
});

// POST /coupons/validate  (public preview; recompute on order creation)
export const validateCouponController = catchAsync(async (req, res) => {
  const { code, subtotal } = req.body;
  const coupon = await couponModel.findOne({ code }).lean();

  if (!coupon || !coupon.isActive) {
    throw new AppError("Invalid or inactive coupon", 404);
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    throw new AppError("Coupon has expired", 400);
  }
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError("Coupon usage limit reached", 400);
  }
  if (subtotal < (coupon.minOrderAmount ?? 0)) {
    throw new AppError(
      `Minimum order amount is ৳${(coupon.minOrderAmount / 100).toLocaleString("en-IN")}`,
      400,
    );
  }

  let discount =
    coupon.type === "percentage"
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value;

  if (coupon.maxDiscount != null) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  discount = Math.min(Math.max(discount, 0), subtotal);

  res.json({
    success: true,
    data: {
      code: coupon.code,
      discount,
      finalTotal: subtotal - discount,
    },
  });
});
