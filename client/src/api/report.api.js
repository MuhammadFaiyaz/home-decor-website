import api from "./axios.js";

export const fetchDashboard = async (range) => {
  const { data } = await api.get("/reports/overview", { params: { range } });
  return data.data;
};