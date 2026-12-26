import { z } from "zod";
import { RANGES } from "../config/reports.js";

export const overviewValidator = z.object({
  query: z.object({
    range: z.enum(RANGES).default("7d"),
  }),
});