import { useMutation } from "@tanstack/react-query";
import { trackOrder } from "../api/order.api.js";

export const useTrackOrder = () => useMutation({ mutationFn: trackOrder });