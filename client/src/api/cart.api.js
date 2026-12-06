import api from "./axios.js";

// Only ids and quantities leave the browser, never prices
export const quoteCart = async (lines) => {
  const { data } = await api.post("/cart/quote", { items: lines });
  return data.data; // { lines, subtotal }
};