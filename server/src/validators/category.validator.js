import { z } from "zod";

export const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid ID");

export const imageInput = z.object({
  url: z
    .string({ error: "Image URL is required" })
    .trim()
    .max(500)
    .refine((u) => 
      u.startsWith("https://"), "Image URL must start with https://"
    ),
  publicId: z.string().trim().max(200).optional(),
});
const name = z.string({ error: 'Name is required' }).trim().min(2).max(60);
const description = z.string().trim().max(500);

export const idParamValidator = z.object({
  params: z.object({ id: objectId }),
});

export const slugParamValidator = z.object({
  params: z.object({
    slug: z.string().trim().toLowerCase().min(1).max(120),
  }),
});

export const createCategoryValidator = z.object({
  body: z.object({
    name,
    description: description.optional(),
    image: imageInput.optional(),
  }),
});

export const updateCategoryValidator = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object({
      name: name.optional(),
      description: description.optional(),
      image: imageInput.nullable().optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, 'Nothing to update'),
});