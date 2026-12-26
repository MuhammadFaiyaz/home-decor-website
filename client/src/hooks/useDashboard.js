import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchDashboard } from "../api/report.api.js";

export const useDashboard = (range) =>
  useQuery({
    queryKey: ["dashboard", range],
    queryFn: () => fetchDashboard(range),
    placeholderData: keepPreviousData, // no blank flash when switching the range
    staleTime: 60 * 1000,
  });