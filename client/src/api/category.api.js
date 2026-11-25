import api from "./axios.js";

export const fetchAdminCaregories = async () => {
  const { data } = await api.get("/categories/admin/list");
  return data.data.categories;
};
