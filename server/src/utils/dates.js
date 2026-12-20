// Bangladesh is UTC+6 all year (no daylight saving), so day limits are exact.
const DAY = 24 * 60 * 60 * 1000;

// "2026-12-13" -> 13 Dec 00:00 in Bangladesh
export const dhakaDayStart = (ymd) => new Date(`${ymd}T00:00:00+06:00`);

// The start of the next day: use it with $lt so the whole last day is included
export const dhakaNextDayStart = (ymd) =>
  new Date(dhakaDayStart(ymd).getTime() + DAY);