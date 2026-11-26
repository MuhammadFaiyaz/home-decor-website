import { isCommonPassword } from "./commonPasswords.js";

export const LEVELS = ["", "Weak", "Fair", "Good", "Strong"];

// Only a hint for the user. It never blocks the form.
export const getPasswordStrength = (value = "") => {
  if (!value) return 0;
  if (value.length < 8 || isCommonPassword(value)) return 1;
  const types = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) =>
    r.test(value),
  ).length;

  const points =
    (value.length >= 8) +
    (value.length >= 12) +
    (value.length >= 16) +
    (types >= 3);

  return Math.min(4, Math.max(2, points));
};
