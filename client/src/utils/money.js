// Prices are stored in paisa (integer): 1499900 becomes "৳14,999"
export const formatPrice = (paisa) => {
  const taka = paisa/100;
  return `৳ ${taka.toLocaleString("en-In", {
    minimumFractionDigits: Number.isInteger(taka)? 0:2,
    maximumFractionDigits: 2
  })}`
}

// A shopper types taka ("14999"), the database stores paisa (1499900)
export const takaToPaisa = (taka) => Math.round(Number(taka) * 100);

// The database stores paisa (149900), the form shows taka ("1499")
export const paisaToTaka = (paisa) => String(paisa / 100);