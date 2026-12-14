import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../utils/AxiosInstance";

export const useCreateContact = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["contact"],
    mutationFn: async (data) => {
      const res = await axiosInstance.post("/contact/create", data);
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact'] })
    }
  });
};

export const useGetContact = (params = {}) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    category = undefined,
    fullname = undefined,
    email = undefined,
    status = undefined,
    priority = undefined,
  } = params;
  const queryParams = {
    page,
    limit,
    search,
    ...(category && { category: category }),
    ...(fullname && { fullname: fullname }),
    ...(email && { email: email }),
    ...(status && { status: status }),
    ...(priority && { priority: priority }),
  };
  return useQuery({
    queryKey: ["contact", page, limit, search, category, fullname, email, status, priority],
    queryFn: async () => {
      const res = await axiosInstance.get("/contact", { params: queryParams });
      return res.data;
    },
  });
};

export const useReplyContact = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["contact"],
    mutationFn: async ({ id, ...data }) => {
      const res = await axiosInstance.post(`/contact/${id}/reply`, data);
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact'] })
    }
  });
};

export const useDeleteContact = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["contact"],
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/contact/${id}`);
      return res.data
    },
    onSuccess: () =>{
      queryClient.invalidateQueries({queryKey : ['contact']})
    }
  });
};  

export const useUpdateContact = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["contact"],
    mutationFn: async ({ id, ...data }) => {
      const res = await axiosInstance.put(`/contact/${id}`, data);
      return res.data
    },
    onSuccess: () =>{
      queryClient.invalidateQueries({queryKey : ['contact']})
    }
  });
};
