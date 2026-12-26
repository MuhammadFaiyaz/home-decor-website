// Bangladesh is UTC+6 all year (no daylight saving), so day limits are exact.
const DAY = 24 * 60 * 60 * 1000;

// "2026-12-13" -> 13 Dec 00:00 in Bangladesh
export const dhakaDayStart = (ymd) => new Date(`${ymd}T00:00:00+06:00`);

// The start of the next day: use it with $lt so the whole last day is included
export const dhakaNextDayStart = (ymd) =>
  new Date(dhakaDayStart(ymd).getTime() + DAY);

const OFFSET = 6 * 60 * 60 * 1000; // Bangladesh is UTC+6 all year

// Today's date in Bangladesh, as "YYYY-MM-DD"
export const dhakaToday = () =>
  new Date(Date.now() + OFFSET).toISOString().slice(0, 10);

export const addDays = (ymd, n) =>
  new Date(Date.parse(`${ymd}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

// First day of the month, shifted by whole months (-1 = last month)
const monthStart = (ymd, shift = 0) => {
  const d = new Date(Date.parse(`${ymd.slice(0, 8)}01T00:00:00Z`));
  d.setUTCMonth(d.getUTCMonth() + shift);
  return d.toISOString().slice(0, 10);
};

const daysBetween = (a, b) =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY);

// A report range in Bangladesh time. "to" is exclusive (use it with $lt).
// prev* is the period to compare with: the same length, right before.
export const dhakaRange = (key) => {
  const today = dhakaToday();
  const tomorrow = addDays(today, 1);
  let from, to, prevFrom, prevTo;

  if (key === "today") {
    from = today;
    to = tomorrow;
    prevFrom = addDays(today, -1);
    prevTo = today;
  } else if (key === "7d") {
    from = addDays(today, -6);
    to = tomorrow;
    prevFrom = addDays(from, -7);
    prevTo = from;
  } else if (key === "month") {
    from = monthStart(today);
    to = tomorrow;
    // Same number of days from the start of last month, so the comparison is fair
    prevFrom = monthStart(today, -1);
    prevTo = addDays(prevFrom, daysBetween(from, to));
    if (prevTo > from) prevTo = from;
  } else {
    from = monthStart(today, -1);
    to = monthStart(today);
    prevFrom = monthStart(today, -2);
    prevTo = from;
  }

  return {
    key,
    fromYmd: from,
    toYmd: to,
    from: dhakaDayStart(from),
    to: dhakaDayStart(to),
    prevFrom: dhakaDayStart(prevFrom),
    prevTo: dhakaDayStart(prevTo),
  };
};