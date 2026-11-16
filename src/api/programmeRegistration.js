import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../utils/AxiosInstance';

/**
 * Centralised endpoint contract for programme registrations and attendance.
 *
 * NOTE: These routes extend the convention already used in `src/api/program.js`
 * (POST/GET `/program/:programId/registrations`). The backend for the endpoints
 * marked "PLACEHOLDER" is not implemented yet — adjust the paths here only, and
 * every hook below will follow.
 */
export const PROGRAMME_REGISTRATION_ENDPOINTS = {
  // POST — public: register the current user for a programme
  register: (programmeId) => `/program/${programmeId}/registrations`,

  // GET — admin: all registrations across programmes (search/filter/paginate)
  list: '/program/registrations', // PLACEHOLDER path

  // GET — public: registrations belonging to the signed-in / remembered user
  mine: '/program/registrations/mine', // PLACEHOLDER path

  // GET — single registration by id
  byId: (registrationId) => `/program/registrations/${registrationId}`, // PLACEHOLDER path

  // PATCH — approve / reject / waitlist (body: { status, adminRemarks })
  status: (registrationId) => `/program/registrations/${registrationId}/status`, // PLACEHOLDER path

  // PATCH — user cancels their own registration
  cancel: (registrationId) => `/program/registrations/${registrationId}/cancel`, // PLACEHOLDER path

  // GET — dashboard statistics for the participants page
  stats: '/program/registrations/stats', // PLACEHOLDER path

  // GET / POST — attendance for a programme (mark present/absent)
  attendance: (programmeId) => `/program/${programmeId}/attendance`, // PLACEHOLDER path

  // GET — attendance history for one registration
  registrationAttendance: (registrationId) =>
    `/program/registrations/${registrationId}/attendance`, // PLACEHOLDER path
};

const REGISTRATION_KEY = ['programmeRegistration'];
const ATTENDANCE_KEY = ['programmeAttendance'];

const invalidateRegistrationData = (queryClient) => {
  queryClient.invalidateQueries({ queryKey: REGISTRATION_KEY });
  queryClient.invalidateQueries({ queryKey: ATTENDANCE_KEY });
  queryClient.invalidateQueries({ queryKey: ['program'] });
};

/* ────────────────────────────── Public ────────────────────────────── */

/** Register the current user for a programme. */
export const useRegisterForProgramme = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['registerForProgramme'],
    mutationFn: async ({ programmeId, ...payload }) => {
      const res = await axiosInstance.post(
        PROGRAMME_REGISTRATION_ENDPOINTS.register(programmeId),
        payload,
      );
      return res.data;
    },
    onSuccess: () => invalidateRegistrationData(queryClient),
  });
};

/** Registrations belonging to the current user (guest identity via email/userId). */
export const useGetMyProgrammeRegistrations = ({ email, userId } = {}) =>
  useQuery({
    queryKey: [...REGISTRATION_KEY, 'mine', email ?? '', userId ?? ''],
    enabled: Boolean(email || userId),
    queryFn: async () => {
      const params = {};
      if (email) params.email = email;
      if (userId) params.userId = userId;
      const res = await axiosInstance.get(PROGRAMME_REGISTRATION_ENDPOINTS.mine, { params });
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

/** Single registration with all submitted responses. */
export const useGetProgrammeRegistrationById = (registrationId) =>
  useQuery({
    queryKey: [...REGISTRATION_KEY, 'one', registrationId],
    enabled: Boolean(registrationId),
    queryFn: async () => {
      const res = await axiosInstance.get(PROGRAMME_REGISTRATION_ENDPOINTS.byId(registrationId));
      return res.data;
    },
  });

/** Cancel the current user's registration where permitted. */
export const useCancelProgrammeRegistration = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (registrationId) => {
      const res = await axiosInstance.patch(
        PROGRAMME_REGISTRATION_ENDPOINTS.cancel(registrationId),
      );
      return res.data;
    },
    onSuccess: () => invalidateRegistrationData(queryClient),
  });
};

/* ─────────────────────────────── Admin ────────────────────────────── */

/** All registrations across programmes. */
export const useGetAllProgrammeRegistrations = (params = {}) => {
  const { page = 1, limit = 10, search = '', status, programmeId, from, to } = params;

  const requestParams = { page, limit };
  if (search) requestParams.search = search;
  if (status && status !== 'All') requestParams.status = status;
  if (programmeId && programmeId !== 'All') requestParams.programmeId = programmeId;
  if (from) requestParams.from = from;
  if (to) requestParams.to = to;

  return useQuery({
    queryKey: [...REGISTRATION_KEY, 'all', requestParams],
    queryFn: async () => {
      const res = await axiosInstance.get(PROGRAMME_REGISTRATION_ENDPOINTS.list, {
        params: requestParams,
      });
      return res.data;
    },
    placeholderData: keepPreviousData,
  });
};

/** Registration dashboard statistics. */
export const useGetRegistrationStats = () =>
  useQuery({
    queryKey: [...REGISTRATION_KEY, 'stats'],
    queryFn: async () => {
      const res = await axiosInstance.get(PROGRAMME_REGISTRATION_ENDPOINTS.stats);
      return res.data;
    },
  });

const setRegistrationStatus = ({ registrationId, status, adminRemarks }) =>
  axiosInstance
    .patch(PROGRAMME_REGISTRATION_ENDPOINTS.status(registrationId), { status, adminRemarks })
    .then((res) => res.data);

/** Update a registration's status (approve / reject / waitlist). */
export const useUpdateRegistrationStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setRegistrationStatus,
    onSuccess: () => invalidateRegistrationData(queryClient),
  });
};

export const useApproveRegistration = useUpdateRegistrationStatus;
export const useRejectRegistration = useUpdateRegistrationStatus;
export const useWaitlistRegistration = useUpdateRegistrationStatus;

/* ───────────────────────────── Attendance ─────────────────────────── */

/** Attendance records for a programme (approved participants). */
export const useGetProgrammeAttendance = (programmeId) =>
  useQuery({
    queryKey: [...ATTENDANCE_KEY, programmeId],
    enabled: Boolean(programmeId),
    queryFn: async () => {
      const res = await axiosInstance.get(PROGRAMME_REGISTRATION_ENDPOINTS.attendance(programmeId));
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

/** Mark a participant present or absent for a programme. */
export const useMarkProgrammeAttendance = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ programmeId, registrationId, status, remarks }) => {
      const res = await axiosInstance.post(
        PROGRAMME_REGISTRATION_ENDPOINTS.attendance(programmeId),
        { registrationId, status, remarks },
      );
      return res.data;
    },
    onSuccess: () => invalidateRegistrationData(queryClient),
  });
};

/** Attendance history for a single registration. */
export const useGetRegistrationAttendanceHistory = (registrationId) =>
  useQuery({
    queryKey: [...ATTENDANCE_KEY, 'history', registrationId],
    enabled: Boolean(registrationId),
    queryFn: async () => {
      const res = await axiosInstance.get(
        PROGRAMME_REGISTRATION_ENDPOINTS.registrationAttendance(registrationId),
      );
      return res.data;
    },
  });
