import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  createCoupon,
  deleteCoupon,
  fetchCoupons,
  updateCoupon,
} from "../api/coupon.api.js";

const KEY = ["admin-coupons"];

export const useCoupons = () =>
  useQuery({
    queryKey: KEY,
    queryFn: fetchCoupons,
    staleTime: 60 * 1000,
  });

export const useCreateCoupon = (onSuccess) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createCoupon,
    onSuccess: (coupon) => {
      toast.success("Coupon created");
      qc.invalidateQueries({ queryKey: KEY });
      onSuccess?.(coupon);
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed to create coupon"),
  });
};

export const useToggleCoupon = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }) => updateCoupon(id, { isActive }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
    onError: (e) => toast.error(e.response?.data?.message || "Could not update status"),
  });
};

export const useDeleteCoupon = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteCoupon,
    onSuccess: () => {
      toast.success("Coupon deleted");
      qc.invalidateQueries({ queryKey: KEY });
    },
    onError: (e) => toast.error(e.response?.data?.message || "Could not delete coupon"),
  });
};
