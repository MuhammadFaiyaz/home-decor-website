import { body } from "express-validator";

const ALLOWED_FIELDS = [
  "deliveryInsideDhaka",
  "deliveryOutsideDhaka",
  "freeDeliveryThreshold",
  "hotline",
  "announcementText",
  "announcementActive",
  "heroBanner",
];

export const updateSettingsValidator = [
  body().custom((bodyData) => {
    const hasField = ALLOWED_FIELDS.some((f) => bodyData?.[f] !== undefined);
    if (!hasField) {
      throw new Error("Provide at least one settings field to update");
    }
    return true;
  }),
  body("deliveryInsideDhaka")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Inside Dhaka delivery charge must be 0 or more")
    .toFloat(),
  body("deliveryOutsideDhaka")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Outside Dhaka delivery charge must be 0 or more")
    .toFloat(),
  body("freeDeliveryThreshold")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Free delivery threshold must be 0 or more")
    .toFloat(),
  body("hotline")
    .optional()
    .trim()
    .isLength({ max: 40 })
    .withMessage("Hotline must be 40 characters or fewer"),
  body("announcementText")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Announcement text must be 200 characters or fewer"),
  body("announcementActive")
    .optional()
    .isBoolean()
    .withMessage("announcementActive must be a boolean")
    .toBoolean(),
  body("heroBanner")
    .optional()
    .isObject()
    .withMessage("heroBanner must be an object"),
  body("heroBanner.title")
    .optional()
    .trim()
    .isLength({ max: 120 }),
  body("heroBanner.subtitle")
    .optional()
    .trim()
    .isLength({ max: 240 }),
  body("heroBanner.imageUrl")
    .optional()
    .trim(),
  body("heroBanner.linkUrl")
    .optional()
    .trim(),
  body("heroBanner.isActive")
    .optional()
    .isBoolean()
    .toBoolean(),
];
