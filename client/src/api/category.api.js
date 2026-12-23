import api from "./axios.js";

export const fetchAdminCategories = async () => {
  const { data } = await api.get("/categories/admin/list");
  return data.data.categories;
};

export const fetchCategories = async () => {
  const { data } = await api.get("/categories");
  return data.data.categories;
};

export const fetchCategory = async (slug) => {
  const { data } = await api.get(`/categories/${slug}`);
  return data.data.category;
};

export const createCategory = async (payload) => {
  const { data } = await api.post("/categories", payload);
  return data.data.category;
};

export const updateCategory = async (id, payload) => {
  const { data } = await api.patch(`/categories/${id}`, payload);
  return data.data.category;
};

export const deleteCategory = async (id) => {
  const { data } = await api.delete(`/categories/${id}`);
  return data;
};
