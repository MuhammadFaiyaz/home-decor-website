import { z } from "zod";

const heroBannerSchema = z.object({
  title: z
    .string()
    .trim()
    .max(120, "Hero banner title must be 120 characters or fewer")
    .optional(),
  subtitle: z
    .string()
    .trim()
    .max(240, "Hero banner subtitle must be 240 characters or fewer")
    .optional(),
  imageUrl: z.string().trim().optional(),
  linkUrl: z.string().trim().optional(),
  isActive: z.boolean().optional(),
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
      .max(40, "Hotline must be 40 characters or fewer")
      .optional(),
    announcementText: z
      .string()
      .trim()
      .max(200, "Announcement text must be 200 characters or fewer")
      .optional(),
    announcementActive: z.boolean().optional(),
    heroBanner: heroBannerSchema.optional(),
  })
  .refine(
    (data) => Object.values(data).some((v) => v !== undefined),
    "Provide at least one settings field to update",
  );

export const updateSettingsValidator = z.object({
  body: settingsBodySchema,
});
