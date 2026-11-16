import {
  CalendarDays,
  Clock3,
  DollarSign,
  MapPin,
  Pencil,
  Target,
  Users,
  X,
} from 'lucide-react';
import { Table, Tag } from 'antd';
import { toast } from 'sonner';
import { Button } from '../../../components/ui';
import { DetailItem, SectionLabel, pillClass } from '../components/AdminUI';
import { useGetProgramRegistrations, useUpdateProgramAttendance } from '../../../api/program';

const statusTone = {
  Ongoing: 'success',
  Pending: 'warning',
  Completed: 'neutral',
  Cancelled: 'danger',
};

const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || amount === '') return '—';
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(Number(amount));
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const ProgrammeDetails = ({ programme, onEdit, onClose }) => {
  const {
    data: registrationResponse,
    isPending: registrationsLoading,
    isError: registrationsError,
  } = useGetProgramRegistrations(programme?._id);
  const { mutateAsync: updateAttendance, isPending: attendanceUpdating } = useUpdateProgramAttendance();

  if (!programme) return null;

  const registrations = registrationResponse?.data?.registrations ?? [];
  const counts = registrationResponse?.data?.counts ?? { registered: 0, attended: 0 };
  const registrationColumns = [
    { title: 'Name', dataIndex: 'fullName', key: 'fullName' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Phone', dataIndex: 'phone', key: 'phone' },
    { title: 'Community', dataIndex: 'community', key: 'community' },
    {
      title: 'Attendance',
      key: 'attendance',
      render: (_, registration) => (
        <div className="flex items-center gap-2">
          <Tag color={registration.attended ? 'green' : 'default'}>
            {registration.attended ? 'Attended' : 'Registered'}
          </Tag>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={attendanceUpdating}
            onClick={async () => {
              try {
                await updateAttendance({
                  registrationId: registration._id,
                  attended: !registration.attended,
                });
                toast.success(registration.attended ? 'Attendance removed.' : 'Marked as attended.');
              } catch (error) {
                toast.error(error?.response?.data?.message || 'Could not update attendance.');
              }
            }}
          >
            {registration.attended ? 'Undo' : 'Mark attended'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-[20px] border border-gray-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className={pillClass(statusTone[programme.status] || 'neutral')}>
            {programme.status || 'Pending'}
          </span>
          {programme.programmeType && (
            <span className={pillClass('neutral')}>{programme.programmeType}</span>
          )}
        </div>
        <h3 className="m-0 font-serif text-xl leading-snug text-gray-900">
          {programme.title}
        </h3>
        {programme.description && (
          <p className="m-0 mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-600">
            {programme.description}
          </p>
        )}
      </div>

      <section className="space-y-4">
        <SectionLabel>Schedule &amp; logistics</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem label="Start date" value={formatDate(programme.startDate)} icon={CalendarDays} />
          <DetailItem label="End date" value={formatDate(programme.endDate)} icon={CalendarDays} />
          <DetailItem label="Duration" value={programme.duration} icon={Clock3} />
          <DetailItem label="Location" value={programme.location} icon={MapPin} />
        </dl>
      </section>

      <section className="space-y-4">
        <SectionLabel>Programme</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem label="Coordinator" value={programme.coordinator} icon={Target} />
          <DetailItem
            label="Expected participants"
            value={(Number(programme.participant) || 0).toLocaleString()}
            icon={Users}
          />
          <DetailItem
            label="Registration fee"
            value={
              Number(programme.registrationFee) === 0
                ? 'Free'
                : formatCurrency(programme.registrationFee)
            }
            icon={DollarSign}
          />
          <DetailItem label="Beneficiaries" value={programme.beneficiary} icon={Users} />
        </dl>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionLabel>Registrations &amp; attendance</SectionLabel>
          {!registrationsError && !registrationsLoading && (
            <p className="m-0 text-sm text-gray-600">
              <strong>{counts.registered}</strong> registered · <strong>{counts.attended}</strong> attended
            </p>
          )}
        </div>
        {registrationsError ? (
          <p className="m-0 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
            Could not load programme registrations. Please try again.
          </p>
        ) : (
          <Table
            rowKey="_id"
            columns={registrationColumns}
            dataSource={registrations}
            loading={registrationsLoading}
            pagination={{ pageSize: 8, hideOnSinglePage: true }}
            locale={{ emptyText: 'No one has registered for this programme yet.' }}
            scroll={{ x: 700 }}
            size="small"
          />
        )}
      </section>

      {programme.objective && (
        <section className="space-y-3">
          <SectionLabel>Objective</SectionLabel>
          <p className="m-0 whitespace-pre-line text-[15px] leading-relaxed text-gray-700">
            {programme.objective}
          </p>
        </section>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row">
        <Button type="button" variant="outline" size="lg" onClick={onClose} icon={X} fullWidth>
          Close
        </Button>
        <Button type="button" variant="primary" size="lg" icon={Pencil} onClick={onEdit} fullWidth>
          Edit programme
        </Button>
      </div>
    </div>
  );
};

export default ProgrammeDetails;
