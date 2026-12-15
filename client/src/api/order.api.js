import api from "./axios.js";

// Only who, where and which products leave the browser, never prices or the fee
export const createOrder = async(payload)=> {
  const { data } = await api.post("/orders", payload);
  return data.data.order;
}

// The signed-in customer's own orders
export const fetchMyOrders = async (params) => {
  const { data } = await api.get("/orders/my", { params });
  return { orders: data.data.orders, meta: data.meta };
};

export const fetchMyOrder = async (orderNumber) => {
  const { data } = await api.get(`/orders/my/${orderNumber}`);
  return data.data.order;
};

// Guest tracking: needs both the order number and the phone used at checkout
export const trackOrder = async (payload) => {
  const { data } = await api.post("/orders/track", payload);
  return data.data.order;
};