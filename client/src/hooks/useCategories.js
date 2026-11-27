import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "../api/category.api.js";

// Categories change rarely, so keep them fresh for 10 minutes
export const useCategories = () => useQuery({
  queryKey:['categories'],
  queryFn: fetchCategories,
  staleTime: 10*60*1000   //1 hours
})