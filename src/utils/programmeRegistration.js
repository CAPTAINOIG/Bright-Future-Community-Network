/**
 * Shared options, tones and helpers for programme registration & attendance.
 * Used by both the public registration flow and the admin screens.
 */

export const REGISTRATION_STATUSES = ['Pending', 'Approved', 'Rejected', 'Waitlisted', 'Cancelled'];

export const REGISTRATION_STATUS_OPTIONS = ['All', ...REGISTRATION_STATUSES];

const registrationStatusTones = {
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'danger',
  Waitlisted: 'neutral',
  Cancelled: 'neutral',
};

export const registrationStatusTone = (status) => registrationStatusTones[status] || 'neutral';

export const attendanceStatusTone = (status) => {
  if (status === 'Present') return 'success';
  if (status === 'Absent') return 'danger';
  return 'neutral';
};

export const ATTENDANCE_STATUSES = ['Present', 'Absent'];

export const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say'];

export const AGE_RANGE_OPTIONS = [
  'Under 18',
  '18-24',
  '25-34',
  '35-44',
  '45-54',
  '55-64',
  '65+',
];

/** Programme statuses that allow registration while the programme has not ended. */
const OPEN_PROGRAMME_STATUSES = ['Pending', 'Ongoing'];

/**
 * Decide whether a programme currently accepts registrations.
 *
 * Uses the backend fields when present (`registrationOpen` / `registrationDeadline`)
 * and otherwise derives the answer from the programme status and end date, so no
 * backend change is required for the button to behave correctly.
 */
export const isRegistrationOpen = (programme) => {
  if (!programme) return false;

  if (typeof programme.registrationOpen === 'boolean') return programme.registrationOpen;

  const statusAllows = OPEN_PROGRAMME_STATUSES.includes(programme.status);
  if (!statusAllows) return false;

  const now = new Date();

  if (programme.registrationDeadline) {
    const deadline = new Date(programme.registrationDeadline);
    if (!Number.isNaN(deadline.getTime()) && deadline.getTime() < now.getTime()) return false;
  }

  if (programme.endDate) {
    const end = new Date(programme.endDate);
    end.setHours(23, 59, 59, 999);
    if (!Number.isNaN(end.getTime()) && end.getTime() < now.getTime()) return false;
  }

  return true;
};

export const formatRegistrationDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatRegistrationDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Normalises the several shapes a registration payload may arrive in.
 * Accepts a registration with a populated `programmeId` object, a flat record,
 * or a `{ programme: {...} }` shape.
 */
export const getRegistrationProgramme = (registration) => {
  if (!registration) return null;
  const programme = registration.programmeId ?? registration.programme ?? null;
  return programme && typeof programme === 'object' ? programme : null;
};

export const getRegistrationProgrammeTitle = (registration) =>
  getRegistrationProgramme(registration)?.title ||
  registration?.programmeTitle ||
  registration?.programmeName ||
  '—';

/**
 * Normalises the several list shapes an API response may arrive in:
 * `[...]`, `{ data: [...] }`, `{ data: { registrations: [...] } }`.
 */
export const toRegistrationArray = (response) => {
  if (!response) return [];
  if (Array.isArray(response)) return response;

  const payload = response.data ?? response;
  if (Array.isArray(payload)) return payload;

  return payload?.registrations ?? payload?.registration ?? payload?.participants ?? [];
};

/** programme id from a registration, whether `programmeId` is populated or not. */
export const getRegistrationProgrammeId = (registration) => {
  const value = registration?.programmeId ?? registration?.programme;
  if (!value) return null;
  return typeof value === 'object' ? value._id ?? null : value;
};

/** Find the current user's registration for a given programme (if any). */
export const findRegistrationForProgramme = (registrations, programmeId) => {
  if (!programmeId) return null;
  return (
    (registrations || []).find(
      (registration) => String(getRegistrationProgrammeId(registration)) === String(programmeId),
    ) || null
  );
};

/** Attendance status for a registration, wherever the backend places it. */
export const getRegistrationAttendanceStatus = (registration) =>
  registration?.attendance?.status ?? registration?.attendanceStatus ?? null;

/** A registration can be cancelled by the user while it is still pending/approved. */
export const canCancelRegistration = (registration) =>
  ['Pending', 'Approved', 'Waitlisted'].includes(registration?.status);
