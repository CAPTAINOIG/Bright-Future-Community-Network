import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../utils/AxiosInstance";

export const useCreateGallery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["gallery"],
    mutationFn: async (data) => {
      const res = await axiosInstance.post("/gallery", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
    },
  });
};

export const useGetAllGallery = ({ params = {} } = {}) => {
  const { search, page = 1, limit = 10, status, category, type } = params;
  const queryParams = { search, page, limit, status, category, type };
  return useQuery({
    queryKey: ["gallery", queryParams],
    queryFn: async () => {
      const res = await axiosInstance.get("/gallery", {
        params: queryParams,
      });
      return res.data;
    },
  });
};

export const useUpdateGallery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["gallery"],
    mutationFn: async ({ id, data }) => {
      const res = await axiosInstance.put(`/gallery/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
    },
  });
};

export const useDeleteGallery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["gallery"],
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/gallery/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
    },
  });
};
