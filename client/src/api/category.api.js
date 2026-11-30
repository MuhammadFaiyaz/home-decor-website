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