import { useQuery } from "@tanstack/react-query";
import { fetchMyOrder } from "../api/order.api.js";

export const useMyOrder = (orderNumber) =>
  useQuery({
    queryKey: ["my-order", orderNumber],
    queryFn: () => fetchMyOrder(orderNumber),
    // A missing order will not appear by asking again
    retry: (count, err) => err.response?.status !== 404 && count < 1,
  });
