import api from "./axios.js";

export const fetchCoupons = async () => {
  const { data } = await api.get("/coupons");
  return data.data.coupons;
};

export const createCoupon = async (payload) => {
  const { data } = await api.post("/coupons", payload);
  return data.data.coupon;
};

export const updateCoupon = async (id, patch) => {
  const { data } = await api.patch(`/coupons/${id}`, patch);
  return data.data.coupon;
};

export const deleteCoupon = async (id) => {
  await api.delete(`/coupons/${id}`);
};

export const validateCoupon = async (code, subtotal) => {
  const { data } = await api.post("/coupons/validate", { code, subtotal });
  return data.data;
};
