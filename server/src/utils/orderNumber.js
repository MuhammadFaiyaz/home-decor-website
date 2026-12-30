import crypto from "node:crypto";

// PUR-240512-4821: date + 4 random digits. A rare collision is retried in the controller.
export const generateOrderNumber = () => {
  const d = new Date(Date.now() + 6 * 60 * 60 * 1000);
  const yy = String(d.getUTCFullYear()).slice(2);
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const rand = String(crypto.randomInt(0, 10000)).padStart(4, "0");
  return `PUR-${yy}${mm}${dd}-${rand}`;
};
