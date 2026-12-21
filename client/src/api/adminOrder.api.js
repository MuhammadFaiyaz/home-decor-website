import api from "./axios.js";

export const fetchAdminOrders = async (params) => {
  const { data } = await api.get("/orders/admin/list", { params });
  return { orders: data.data.orders, meta: data.meta };
};

export const fetchAdminOrderStats = async () => {
  const { data } = await api.get("/orders/admin/stats");
  return data.data; // { counts, all }
};

export const fetchAdminOrder = async (id) => {
  const { data } = await api.get(`/orders/admin/${id}`);
  return data.data.order;
};

export const setOrderStatus = async (id, status) => {
  const { data } = await api.patch(`/orders/admin/${id}/status`, { status });
  return data.data.order;
};

export const cancelOrder = async (id, payload) => {
  const { data } = await api.post(`/orders/admin/${id}/cancel`, payload);
  return data.data.order;
};

export const addOrderNote = async (id, text) => {
  const { data } = await api.post(`/orders/admin/${id}/notes`, { text });
  return data.data.notes;
};

// The order number is sent again, so the server can check it matches
export const removeOrder = (id, orderNumber) =>
  api.delete(`/orders/admin/${id}`, { params: { confirm: orderNumber } });