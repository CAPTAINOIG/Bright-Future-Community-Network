import { Mail, MapPin, Phone, Ticket, UserRound } from 'lucide-react';
import { Button } from 'antd';
import { SectionLabel, DetailItem, pillClass } from '../components/AdminUI';
import {
  formatRegistrationDate,
  formatRegistrationDateTime,
  getRegistrationAttendanceStatus,
  getRegistrationProgramme,
  getRegistrationProgrammeTitle,
  registrationStatusTone,
} from '../../../utils/programmeRegistration';

/**
 * Full registration profile for a single participant, shown in the admin
 * "Programme Participants" drawer so an administrator can review a submission
 * before approving, rejecting or waitlisting it.
 */
const ParticipantDetails = ({ registration, onApprove, onReject, onWaitlist, onClose }) => {
  if (!registration) return null;

  const programme = getRegistrationProgramme(registration);
  const attendance = getRegistrationAttendanceStatus(registration);
  const reference = registration.registrationNumber ?? registration.reference;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center gap-2">
        <span className={pillClass(registrationStatusTone(registration.status))}>
          {registration.status || 'Pending'}
        </span>
        {attendance && <span className={pillClass(attendance === 'Present' ? 'success' : 'danger')}>{attendance}</span>}
        {reference && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600 ring-1 ring-inset ring-gray-200">
            <Ticket size={12} /> {reference}
          </span>
        )}
      </header>

      <section className="space-y-4">
        <SectionLabel>Participant</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem label="Full name" value={registration.fullName} icon={UserRound} />
          <DetailItem label="Email" value={registration.email} icon={Mail} />
          <DetailItem label="Phone" value={registration.phone} icon={Phone} />
          <DetailItem label="Gender" value={registration.gender} />
          <DetailItem label="Age range" value={registration.ageRange} />
          <DetailItem label="Community" value={registration.community} icon={MapPin} />
        </dl>
      </section>

      <section className="space-y-4">
        <SectionLabel>Programme</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem label="Programme" value={getRegistrationProgrammeTitle(registration)} />
          <DetailItem label="Programme status" value={programme?.status} />
          <DetailItem label="Programme date" value={formatRegistrationDate(programme?.startDate)} />
          <DetailItem label="Location" value={programme?.location} icon={MapPin} />
          <DetailItem label="Registered on" value={formatRegistrationDateTime(registration.createdAt)} />
          <DetailItem label="Attendance" value={attendance || 'Not marked'} />
        </dl>
      </section>

      <section className="space-y-3">
        <SectionLabel>Registration responses</SectionLabel>
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <p className="m-0 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Why they want to participate
          </p>
          <p className="mb-0 mt-2 whitespace-pre-line text-[15px] leading-relaxed text-gray-700">
            {registration.motivation || '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <p className="m-0 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Relevant experience / additional information
          </p>
          <p className="mb-0 mt-2 whitespace-pre-line text-[15px] leading-relaxed text-gray-700">
            {registration.additionalAnswers || '—'}
          </p>
        </div>
      </section>

      {(registration.adminRemarks || registration.reviewedBy || registration.reviewedAt) && (
        <section className="space-y-4">
          <SectionLabel>Review</SectionLabel>
          <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DetailItem label="Reviewed by" value={registration.reviewedBy} />
            <DetailItem label="Reviewed at" value={formatRegistrationDateTime(registration.reviewedAt)} />
          </dl>
          {registration.adminRemarks && (
            <div className="rounded-2xl border border-gray-200 bg-white p-4">
              <p className="m-0 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Admin remarks
              </p>
              <p className="mb-0 mt-2 whitespace-pre-line text-[15px] leading-relaxed text-gray-700">
                {registration.adminRemarks}
              </p>
            </div>
          )}
        </section>
      )}

      <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-5">
        <Button type="primary" shape="round" onClick={() => onApprove?.(registration)}>
          Approve
        </Button>
        <Button shape="round" onClick={() => onWaitlist?.(registration)}>
          Waitlist
        </Button>
        <Button danger shape="round" onClick={() => onReject?.(registration)}>
          Reject
        </Button>
        <Button type="text" shape="round" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
};

export default ParticipantDetails;
