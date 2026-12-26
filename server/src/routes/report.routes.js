import { Router } from "express";
import { dashboardOverviewController } from "../controllers/report.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { restrictTo } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { overviewValidator } from "../validators/report.validator.js";

const reportRouter = Router();

reportRouter.use(protect, restrictTo("admin"));

/**
 * @route   GET /api/v1/reports/overview
 * @desc    Dashboard numbers: sales (delivered orders), daily chart, top products, open orders
 * @query   range (today|7d|month|last_month), default 7d. Days are in Bangladesh time.
 */
reportRouter.get("/overview", validate(overviewValidator), dashboardOverviewController);

export default reportRouter;