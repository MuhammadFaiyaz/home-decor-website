import api from "./axios.js";

// Only who, where and which products leave the browser, never prices or the fee
export const createOrder = async(payload)=> {
  const { data } = await api.post("/orders", payload);
  return data.data.order;
}

