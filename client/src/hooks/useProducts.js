import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { fetchProducts, updateProduct } from "../api/product.api.js";
import toast from "react-hot-toast";

// Generic: Home, Shop, Category and Search all reuse it with different params
export const useProducts = (params, options = {}) =>
  useQuery({
    queryKey: ["products", params],
    queryFn: () => fetchProducts(params),
    staleTime: 2 * 60 * 1000, // products change rarely: reuse the answer for 2 minutes
    ...options,
  });

export const useToggleProductFlag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => updateProduct(id, payload),
    onSuccess: (_, { id, payload }) => {
      // Merge only what we changed: the response has no populated category
      queryClient.setQueriesData({ queryKey: ["admin-products"] }, (old) => {
        if (!old?.products) return old;
        return {
          ...old,
          products: old.products.map((p) =>
            p._id === id ? { ...p, ...payload } : p,
          ),
        };
      });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product flag updated");
    },
    onError: (e) =>
      toast.error(e.response?.data?.message || "Could not update flag"),
  });
};
