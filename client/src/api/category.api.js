import api from "./axios.js";

export const fetchAdminCategories = async () => {
  const { data } = await api.get("/categories/admin/list");
  return data.data.categories;
};
