import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchMyOrders } from "../api/order.api.js";

// Logout clears the whole query cache, so one customer never sees another's orders
export const useMyOrders = (params) =>
  useQuery({
    queryKey: ["my-orders", params],
    queryFn: () => fetchMyOrders(params),
    placeholderData: keepPreviousData, // no flash when changing page or tab
  });
