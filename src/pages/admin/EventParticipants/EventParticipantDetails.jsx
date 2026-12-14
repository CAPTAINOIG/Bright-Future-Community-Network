import { CalendarDays, Mail, MapPin, Pencil, Phone, Ticket, Trash2, UserRound } from 'lucide-react';
import { Button } from 'antd';
import { Dropdown } from '../../../components/ui';
import { SectionLabel, DetailItem } from '../components/AdminUI';
import {
  attendanceBadge,
  attendanceOptions,
  formatRegistrationDate,
  formatRegistrationDateTime,
  getRegistrationIsActive,
  registrationStatusBadge,
  registrationStatusOptions,
} from '../../../utils/programmeRegistration';

const EventParticipantDetails = ({ participant, onEdit, onRemove, onChangeStatus, onChangeAttendance, onClose }) => {
  if (!participant) return null;

  const active = getRegistrationIsActive(participant);
  const attended = participant.attended === true;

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
              onClick: () => onChangeStatus?.(participant, option.value),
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
              onClick: () => onChangeAttendance?.(participant, option.value),
            }))}
          trigger={
            <span title="Mark attendance" className={attendanceBadge(attended)}>
              {attended ? 'Present' : 'Absent'}
            </span>
          }
        />
        {participant.ticketCode && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600 ring-1 ring-inset ring-gray-200">
            <Ticket size={12} /> {participant.ticketCode}
          </span>
        )}
      </header>

      <section className="space-y-4">
        <SectionLabel>Participant</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem label="Full name" value={participant.fullName} icon={UserRound} />
          <DetailItem label="Gender" value={participant.gender} icon={UserRound} />
          <DetailItem label="Email" value={participant.email} icon={Mail} />
          <DetailItem label="Phone" value={participant.phone} icon={Phone} />
          <DetailItem label="Community" value={participant.community} icon={MapPin} />
        </dl>
      </section>

      <section className="space-y-4">
        <SectionLabel>Event</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem label="Event" value={participant.eventTitle} />
          <DetailItem label="Venue" value={participant.eventVenue} icon={MapPin} />
          <DetailItem label="Event date" value={formatRegistrationDate(participant.eventDate)} icon={CalendarDays} />
          <DetailItem label="Registered on" value={formatRegistrationDateTime(participant.createdAt)} />
          <DetailItem label="Status" value={active ? 'Active' : 'Inactive'} />
          <DetailItem label="Attendance" value={attended ? 'Present' : 'Absent'} />
        </dl>
      </section>

      <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-5">
        <Button type="primary" shape="round" icon={<Pencil size={15} />} onClick={() => onEdit?.(participant)}>
          Edit participant
        </Button>
        <Button danger shape="round" icon={<Trash2 size={15} />} onClick={() => onRemove?.(participant)}>
          Remove
        </Button>
        <Button type="text" shape="round" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
};

export default EventParticipantDetails;
