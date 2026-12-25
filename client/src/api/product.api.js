import api from "./axios.js";

export const fetchAdminProducts = async (params) => {
  const { data } = await api.get("/products/admin/list", { params });
  return { products: data.data.products, meta: data.meta };
};

// Public list: only active products in active categories (the server enforces it)
export const fetchProducts = async (params) => {
  const { data } = await api.get("/products", { params });
  return { products: data.data.products, meta: data.meta };
};

/* Shows or hides a product in the shop.
 isActive = false hides it (a soft delete: the product and its past orders stay in the database).
 isActive = true shows it again.*/
export const setProductActive = (id, isActive) =>
  api.patch(`/products/${id}`, { isActive });

// One product by slug (the server returns 404 if it is hidden or its category is hidden)
export const fetchProduct = async (slug) => {
  const { data } = await api.get(`/products/${slug}`);
  return data.data.product;
};

// One product by id, with inactive ones too (for the edit form)
export const fetchAdminProduct = async (id) => {
  const { data } = await api.get(`/products/admin/${id}`);
  return data.data.product;
};

export const createProduct = async (payload) => {
  const { data } = await api.post("/products", payload);
  return data.data.product;
};

export const updateProduct = async (id, payload) => {
  const { data } = await api.patch(`/products/${id}`, payload);
  return data.data.product;
};

// What a delete would affect, and what blocks it
export const fetchProductDeleteCheck = async (id) => {
  const { data } = await api.get(`/products/admin/${id}/delete-check`);
  return data.data;
};

// Permanent. The server needs the product name again to be sure.
export const deleteProductPermanently = (id, name) =>
  api.delete(`/products/admin/${id}`, { params: { confirm: name } });