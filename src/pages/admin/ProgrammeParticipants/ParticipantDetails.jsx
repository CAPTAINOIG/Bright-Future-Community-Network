import { Mail, MapPin, Pencil, Phone, Ticket, Trash2, UserRound } from 'lucide-react';
import { Button } from 'antd';
import { Dropdown } from '../../../components/ui';
import { SectionLabel, DetailItem } from '../components/AdminUI';
import {
  attendanceBadge,
  attendanceOptions,
  formatRegistrationDate,
  formatRegistrationDateTime,
  getRegistrationIsActive,
  getRegistrationProgramme,
  getRegistrationProgrammeTitle,
  registrationStatusBadge,
  registrationStatusOptions,
} from '../../../utils/programmeRegistration';

/**
 * Full registration profile for a single participant, shown in the admin
 * "Programme Participants" drawer. A registration is active from the moment it
 * is made; the status and attendance badges are clickable to change them here.
 */
const ParticipantDetails = ({ registration, onEdit, onRemove, onChangeStatus, onChangeAttendance, onClose }) => {
  if (!registration) return null;

  const programme = getRegistrationProgramme(registration);
  const active = getRegistrationIsActive(registration);
  const attended = registration.attended === true;
  const reference = registration.registrationNumber ?? registration.reference;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center gap-2">
        <Dropdown
          items={registrationStatusOptions
            .filter((option) => option.value !== active)
            .map((option) => ({
              key: option.value,
              label: option.label,
              icon: option.icon,
              onClick: () => onChangeStatus?.(registration, option.value),
            }))}
          trigger={
            <span title="Change status" className={registrationStatusBadge(active)}>
              {active ? 'Active' : 'Inactive'}
            </span>
          }
        />
        <Dropdown
          align="left"
          items={attendanceOptions
            .filter((option) => option.value !== attended)
            .map((option) => ({
              key: option.value,
              label: option.label,
              icon: option.icon,
              onClick: () => onChangeAttendance?.(registration, option.value),
            }))}
          trigger={
            <span title="Mark attendance" className={attendanceBadge(attended)}>
              {attended ? 'Present' : 'Absent'}
            </span>
          }
        />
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
          <DetailItem label="Attendance" value={attended ? 'Present' : 'Absent'} />
        </dl>
      </section>

      <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-5">
        <Button type="primary" shape="round" icon={<Pencil size={15} />} onClick={() => onEdit?.(registration)}>
          Edit participant
        </Button>
        <Button danger shape="round" icon={<Trash2 size={15} />} onClick={() => onRemove?.(registration)}>
          Remove
        </Button>
        <Button type="text" shape="round" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
};

export default ParticipantDetails;
