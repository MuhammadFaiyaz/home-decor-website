// Prices are stored in paisa (integer): 1499900 becomes "৳14,999"
export const formatPrice = (pasia) => {
  const taka = paisa/100;
  return `৳${taka.toLocaleString("en-In", {
    minimumFractionDigits: Number.isInteger(taka)? 0:2,
    maximumFractionDigits: 2
  })}`
}