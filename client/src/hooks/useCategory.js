import { useQuery } from "@tanstack/react-query";
import { fetchCategory } from "../api/category.api.js";

export const useCategory = (slug) => useQuery({
  queryKey: ["category", slug],
  queryFn: () => fetchCategory(slug),
  enabled: Boolean(slug),
  staleTime: 10 * 60 * 1000,
  retry: false, // a 404 will not become a 200 on a second try
});
