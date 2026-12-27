import couponModel from "../models/couponModel.model.js";

export const listcouponModels = async (_req, res, next) => {
  try {
    const coupons = await couponModel.find()
      .populate("category", "name slug")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: { coupons } });
  } catch (err) {
    next(err);
  }
};

export const createcouponModel = async (req, res, next) => {
  try {
    const payload = { ...req.body, code: String(req.body.code).trim().toUpperCase() };
    const coupon = await couponModel.create(payload);
    res.status(201).json({ success: true, data: { coupon } });
  } catch (err) {
    next(err);
  }
};

export const updatecouponModel = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.code) updates.code = String(updates.code).trim().toUpperCase();
    const coupon = await couponModel.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!coupon) return res.status(404).json({ success: false, message: "coupon not found" });
    res.json({ success: true, data: { coupon } });
  } catch (err) {
    next(err);
  }
};

export const deletecouponModel = async (req, res, next) => {
  try {
    const coupon = await couponModel.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: "coupon not found" });
    res.json({ success: true, message: "coupon deleted" });
  } catch (err) {
    next(err);
  }
};

export const validatecouponModel = async (req, res, next) => {
  try {
    const code = String(req.body.code || "").trim().toUpperCase();
    const subtotal = Number(req.body.subtotal || 0);
    const coupon = await couponModel.findOne({ code, isActive: true });

    if (!coupon) {
      return res.status(404).json({ success: false, message: "Invalid coupon code" });
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return res.status(400).json({ success: false, message: "coupon has expired" });
    }
    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: "coupon usage limit reached" });
    }
    if (subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order of ৳${coupon.minOrderAmount} required`,
      });
    }

    let discount =
      coupon.type === "percentage"
        ? Math.round((subtotal * coupon.value) / 100)
        : coupon.value;

    if (coupon.maxDiscount !== null) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
    discount = Math.max(0, Math.min(discount, subtotal));

    res.json({ success: true, data: { code: coupon.code, discount } });
  } catch (err) {
    next(err);
  }
};
