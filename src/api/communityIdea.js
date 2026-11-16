import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../utils/AxiosInstance";

export const useCreateCommunityIdea = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["communityIdea"],
    mutationFn: async (data) => {
      const res = await axiosInstance.post("/communityIdea", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["communityIdea"] });
    },
  });
};

export const useGetCommunityIdeas = (params = {}) => {
  const {
    page = 1,
    limit = 10,
    search = "",
    feasibilityStatus,
    priority,
    category,
  } = params;

  const requestParams = { page, limit, search };
  if (feasibilityStatus) requestParams.feasibilityStatus = feasibilityStatus;
  if (priority) requestParams.priority = priority;
  if (category) requestParams.category = category;

  return useQuery({
    queryKey: ["communityIdea", page, limit, search, feasibilityStatus, priority, category],
    queryFn: async () => {
      const res = await axiosInstance.get("/communityIdea", { params: requestParams });
      return res.data;
    },
  });
};

export const useGetCommunityIdeaById = (id) => {
  return useQuery({
    queryKey: ["communityIdea", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await axiosInstance.get(`/communityIdea/${id}`);
      return res.data;
    },
  });
};

export const useUpdateCommunityIdea = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["communityIdea"],
    mutationFn: async ({ id, ...data }) => {
      const res = await axiosInstance.put(`/communityIdea/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["communityIdea"] });
    },
  });
};

export const useDeleteCommunityIdea = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["communityIdea"],
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/communityIdea/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["communityIdea"] });
    },
  });
};
