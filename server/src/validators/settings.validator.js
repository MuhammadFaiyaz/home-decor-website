import { z } from "zod";

const heroBannerSchema = z.object({
  title: z.string().trim().max(120).default(""),
  subtitle: z.string().trim().max(240).default(""),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || v.startsWith("https://"), "Image must start with https://")
    .default(""),
  imagePublicId: z.string().trim().max(200).default(""),
  linkUrl: z
    .string()
    .trim()
    .max(200)
    .transform((v) => v || "/shop")
    // Own pages only: blocks "//other.com" and "javascript:"
    .refine((v) => /^\/(?![/\\])[^\s\\]*$/.test(v), "Link must start with /")
    .default("/shop"),
  isActive: z.boolean().default(true),
});

const settingsBodySchema = z
  .object({
    deliveryInsideDhaka: z
      .number({ error: "Enter the charge" })
      .int("Must be a whole number of paisa")
      .min(0, "Inside Dhaka delivery charge must be 0 or more")
      .max(1_000_000)
      .optional(),
    deliveryOutsideDhaka: z
      .number({ error: "Enter the charge" })
      .int("Must be a whole number of paisa")
      .min(0, "Outside Dhaka delivery charge must be 0 or more")
      .max(1_000_000)
      .optional(),
    freeDeliveryThreshold: z
      .number({ error: "Enter the charge" })
      .int("Must be a whole number of paisa")
      .min(0, "Free delivery threshold must be 0 or more")
      .max(100_000_000)
      .optional(),
    hotline: z
      .string()
      .trim()
      .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+88|88)(?=01)/, ""))
      .refine(
        (v) => !v || /^01[3-9]\d{8}$/.test(v),
        "Enter a valid Bangladeshi mobile number",
      )
      .optional(),
    announcementText: z
      .string()
      .trim()
      .max(200, "Announcement text must be 200 characters or fewer")
      .optional(),
    announcementActive: z.boolean().optional(),
    heroBanners: z.array(heroBannerSchema).max(5, "At most 5 banners").optional(),
  })
  .refine(
    (data) => Object.values(data).some((v) => v !== undefined),
    "Provide at least one settings field to update",
  );

export const updateSettingsValidator = z.object({
  body: settingsBodySchema,
});
