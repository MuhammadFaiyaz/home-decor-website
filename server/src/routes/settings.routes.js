import { Router } from "express";
import {
  settingsSummaryController,
  updateSettingsController,
} from "../controllers/settings.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { restrictTo } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { updateSettingsValidator } from "../validators/settings.validator.js";

const settingsRouter = Router();

/**
 * @route   GET /api/v1/settings
 * @desc    Get store settings (delivery fees, announcement, hero banner)
 * @access  Public
 */
settingsRouter.get("/", settingsSummaryController);

/**
 * @route   PATCH /api/v1/settings
 * @desc    Update store settings
 * @access  Admin
 */
settingsRouter.patch(
  "/",
  protect,
  restrictTo("admin"),
  validate(updateSettingsValidator),
  updateSettingsController,
);

export default settingsRouter;
