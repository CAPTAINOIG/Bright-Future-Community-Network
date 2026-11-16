import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../utils/AxiosInstance";

export const useCreateProgram = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["program"],
    mutationFn: async (data) => {
      const res = await axiosInstance.post("/program", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["program"] });
    },
  });
};

export const useGetPrograms = (params = {}) => {
  const { page = 1, limit = 10, search = "", status, location, programmeType, coordinator } = params;

  const requestParams = { page, limit, search };
  if (status) requestParams.status = status;
  if (location) requestParams.location = location;
  if (programmeType) requestParams.programmeType = programmeType;
  if (coordinator) requestParams.coordinator = coordinator;

  return useQuery({
    queryKey: ["program", page, limit, search, status, location, programmeType, coordinator],
    queryFn: async () => {
      const res = await axiosInstance.get("/program", { params: requestParams });
      return res.data;
    },
  });
};

export const useGetProgramById = (id) => {
  return useQuery({
    queryKey: ["program", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await axiosInstance.get(`/program/${id}`);
      return res.data;
    },
  });
};

export const useUpdateProgram = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["program"],
    mutationFn: async ({ id, ...data }) => {
      const res = await axiosInstance.put(`/program/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["program"] });
    },
  });
};

export const useDeleteProgram = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["program"],
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/program/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["program"] });
    },
  });
};

export const useRegisterForProgram = () =>
  useMutation({
    mutationFn: async ({ programId, ...registration }) => {
      const res = await axiosInstance.post(`/program/${programId}/registrations`, registration);
      return res.data;
    },
  });

export const useGetProgramRegistrations = (programId) =>
  useQuery({
    queryKey: ["programRegistrations", programId],
    enabled: Boolean(programId),
    queryFn: async () => {
      const res = await axiosInstance.get(`/program/${programId}/registrations`);
      return res.data;
    },
  });

export const useUpdateProgramAttendance = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ registrationId, attended }) => {
      const res = await axiosInstance.patch(
        `/program/registrations/${registrationId}/attendance`,
        { attended },
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["programRegistrations"] });
    },
  });
};
