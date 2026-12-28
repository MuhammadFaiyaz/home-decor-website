import api from "./axios.js";

export const fetchSettings = async () => {
  const { data } = await api.get("/settings");
  return data.data.settings;
};

export const updateSettings = async (payload) => {
  const { data } = await api.patch("/settings", payload);
  return data.data.settings;
};
