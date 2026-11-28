import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "../api/product.api.js";

// Generic: Home, Shop, Category and Search all reuse it with different params
export const useProducts = (params, options = {}) =>
  useQuery({
    queryKey: ['products', params],
    queryFn: () => fetchProducts(params),
    staleTime: 2 * 60 * 1000, // products change rarely: reuse the answer for 2 minutes
    ...options
  })