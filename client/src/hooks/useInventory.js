import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import { parseAxiosError } from "../api/axios.js";
import {
  adjustStock,
  fetchInventory,
  fetchInventorySummary,
  fetchStockHistory,
} from "../api/inventory.api.js";

export const useInventorySummary = () =>
  useQuery({
    queryKey: ["inventory-summary"],
    queryFn: fetchInventorySummary,
    staleTime: 30 * 1000,
  });

export const useInventoryList = (params) =>
  useQuery({
    queryKey: ["inventory", params],
    queryFn: () => fetchInventory(params),
    placeholderData: keepPreviousData,
  });

export const useStockHistory = (params) =>
  useQuery({
    queryKey: ["inventory-history", params],
    queryFn: () => fetchStockHistory(params),
    placeholderData: keepPreviousData,
  });

// A stock change also changes the product lists and the shop pages
export const useAdjustStock = () => {
  const queryClient = useQueryClient();

  const refresh = () => {
    for (const key of [
      "inventory-summary",
      "inventory",
      "inventory-history",
      "admin-products",
      "products",
      "product",
      "dashboard",
    ]) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
  };

  return useMutation({
    mutationFn: ({ id, payload }) => adjustStock(id, payload),
    onSuccess: (result) => {
      toast.success(`${result.name}: ${result.before} → ${result.stock}`);
      refresh();
    },
    onError: (error) => {
      toast.error(parseAxiosError(error).message);
      // A 409 means the stock changed meanwhile: show the real numbers
      if (error.response?.status === 409) refresh();
    },
  });
};
