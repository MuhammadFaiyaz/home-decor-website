import api from "./axios.js";

export const fetchAdminProducts = async (params) => {
  const { data } = await api.get("/products/admin/list", { params });
  return { products: data.data.products, meta: data.meta };
};

// Soft delete and restore both use the same PATCH
export const setProductActive = (id, isActive) => api.patch("/products/:id");

