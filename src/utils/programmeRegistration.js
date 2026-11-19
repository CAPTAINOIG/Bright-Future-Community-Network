/**
 * Shared options, tones and helpers for programme registration & attendance.
 * Used by both the public registration flow and the admin screens.
 */

import { Ban, CheckCircle2, CircleCheck, XCircle } from 'lucide-react';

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

/**
 * A registration is active from the moment the user registers until an admin
 * deactivates it. `isActive` defaults to true on the backend, so anything other
 * than an explicit `false` is treated as active.
 */
export const getRegistrationIsActive = (registration) => registration?.isActive !== false;

export const REGISTRATION_ACTIVE_OPTIONS = ['All', 'Active', 'Inactive'];

/** Ring badge classes for a registration's active/inactive status. */
export const registrationStatusBadge = (isActive) =>
  `inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full ring-1 ring-inset ${
    isActive ? 'bg-primary-50 text-primary-700 ring-primary-200' : 'bg-red-50 text-red-700 ring-red-200'
  }`;

/** Dropdown options for toggling a registration active/inactive. */
export const registrationStatusOptions = [
  { value: true, label: 'Activate', icon: CircleCheck },
  { value: false, label: 'Deactivate', icon: Ban },
];

/** Ring badge classes for attendance. */
export const attendanceBadge = (attended) =>
  `inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full ring-1 ring-inset ${
    attended ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-red-50 text-red-700 ring-red-200'
  }`;

/** Dropdown options for marking attendance. */
export const attendanceOptions = [
  { value: true, label: 'Mark present', icon: CheckCircle2 },
  { value: false, label: 'Mark absent', icon: XCircle },
];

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
