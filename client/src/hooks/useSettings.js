import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { fetchSettings, updateSettings } from "../api/settings.api.js";
import { parseAxiosError } from "../utils/axios.js";

const KEY = ["store-settings"];

export const useSettings = () =>
  useQuery({
    queryKey: KEY,
    queryFn: fetchSettings,
    staleTime: 60 * 1000,
  });

export const useUpdateSettings = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateSettings,
    onSuccess: (updatedSettings) => {
      if (updatedSettings) {
        qc.setQueryData(KEY, updatedSettings);
      }
      toast.success("Store settings updated");
    },
    onError: (e) => {
      const { message, errors } = parseAxiosError(e);
      toast.error(errors[0]?.message || message);
    },
  });
};
