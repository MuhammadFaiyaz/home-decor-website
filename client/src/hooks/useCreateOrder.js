import { useMutation } from "@tanstack/react-query";
import { createOrder } from "../api/order.api.js";

// No automatic retry: a retry is decided by the shopper, with the same idempotencyKey
export const useCreateOrder = () => useMutation({ mutationFn: createOrder });