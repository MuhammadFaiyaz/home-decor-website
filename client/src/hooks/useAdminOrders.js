import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import { parseAxiosError } from "../api/axios.js";
import {
  addOrderNote,
  cancelOrder,
  fetchAdminOrder,
  fetchAdminOrders,
  fetchAdminOrderStats,
  removeOrder,
  setOrderStatus,
} from "../api/adminOrder.api.js";

export const useAdminOrders = (params) =>
  useQuery({
    queryKey: ["admin-orders", params],
    queryFn: () => fetchAdminOrders(params),
    placeholderData: keepPreviousData,
  });

export const useAdminOrder = (id) =>
  useQuery({
    queryKey: ["admin-order", id],
    queryFn: () => fetchAdminOrder(id),
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  });

export const useAdminOrderStats = () =>
  useQuery({
    queryKey: ["admin-order-stats"],
    queryFn: fetchAdminOrderStats,
    staleTime: 30 * 1000,
  });

export const useOrderActions = (id) => {
  const queryClient = useQueryClient();

  const refresh = () => {
    for (const key of [
      ["admin-order", id],
      ["admin-orders"],
      ["admin-order-stats"],
      ["admin-products"],
      ["products"], ["dashboard"],
    ]) {
      queryClient.invalidateQueries({ queryKey: key });
    }
  };

  const onError = (error) => {
    toast.error(parseAxiosError(error).message);
    // A 409 usually means someone else changed the order: show the latest
    if (error.response?.status === 409) refresh();
  };

  return {
    setStatus: useMutation({
      mutationFn: (status) => setOrderStatus(id, status),
      onSuccess: (order) => {
        toast.success(`Order is now ${order.status}`);
        refresh();
      },
      onError,
    }),
    cancel: useMutation({
      mutationFn: (payload) => cancelOrder(id, payload),
      onSuccess: () => {
        toast.success("Order cancelled and stock returned");
        refresh();
      },
      onError,
    }),
    addNote: useMutation({
      mutationFn: (text) => addOrderNote(id, text),
      onSuccess: refresh,
      onError,
    }),
    remove: useMutation({
      mutationFn: (orderNumber) => removeOrder(id, orderNumber),
      onSuccess: () => {
        toast.success("Order removed");
        refresh();
      },
      onError,
    }),
  };
};
