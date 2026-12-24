import api from "./axios.js";

export const fetchInventorySummary = async () => {
  const { data } = await api.get("/inventory/summary");
  return data.data; // { lowStockAt, out, low, active }
};

export const fetchInventory = async (params) => {
  const { data } = await api.get("/inventory/products", { params });
  return { products: data.data.products, meta: data.meta };
};

export const fetchStockHistory = async (params) => {
  const { data } = await api.get("/inventory/history", { params });
  return { movements: data.data.movements, meta: data.meta };
};

// change: +10 adds stock, -2 removes stock
export const adjustStock = async (id, payload) => {
  const { data } = await api.post(`/inventory/products/${id}/adjust`, payload);
  return data.data; // { productId, name, before, stock }
};