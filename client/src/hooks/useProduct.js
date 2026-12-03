import { useQuery } from "@tanstack/react-query";
import { fetchProduct } from "../api/product.api.js";

export const useProduct = (slug) => useQuery({
  queryKey: ["product", slug],
  queryFn: () => fetchProduct(slug),
  enabled: Boolean(slug),
  staleTime: 2 * 60 * 1000,
  retry: (count, error) => error?.response?.status !== 404 && count < 1
})