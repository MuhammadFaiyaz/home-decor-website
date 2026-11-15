import crypto from "node:crypto";
import slugify from "slugify";

export const makeSlug = (text) =>
  slugify(text, { lower: true, strict: true, trim: true }) ||
  `item-${crypto.randomBytes(3).toString("hex")}`; // Names in non-Latin scripts (e.g. Bangla) produce an empty slug;

export const uniqueSlug = async (Model, text) => {
  const base = makeSlug(text);
  let slug = base;
  let n = 1;

  while (await Model.exists({ slug })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  return slug;
};
