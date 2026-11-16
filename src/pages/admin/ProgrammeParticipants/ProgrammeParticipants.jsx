import { useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  PauseCircleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { Avatar, Button, Input, Select, Tooltip } from 'antd';
import { Toaster, toast } from 'sonner';
import {
  CalendarCheck as CalendarCheckIcon,
  ClipboardList as ClipboardListIcon,
  Hourglass as HourglassIcon,
  ListChecks as ListChecksIcon,
  ThumbsUp as ThumbsUpIcon,
  ThumbsDown as ThumbsDownIcon,
} from 'lucide-react';
import { Drawer, ConfirmDialog } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { PageIntro, StatCard, pillClass } from '../components/AdminUI';
import ParticipantDetails from './ParticipantDetails';
import { useGetPrograms } from '../../../api/program';
import { useGetAllProgrammeRegistrations, useGetRegistrationStats, useUpdateRegistrationStatus } from '../../../api/programmeRegistration';
import { exportCsv } from '../../../utils/exportCsv';
import {
  REGISTRATION_STATUSES,
  formatRegistrationDate,
  getRegistrationAttendanceStatus,
  getRegistrationProgrammeTitle,
  registrationStatusTone,
  toRegistrationArray,
} from '../../../utils/programmeRegistration';

const STATUS_ACTIONS = {
  Approved: { title: 'Approve registration', confirmText: 'Approve', type: 'success', message: (name) => `Approve ${name}'s registration? They will be confirmed as a participant.` },
  Rejected: { title: 'Reject registration', confirmText: 'Reject', type: 'danger', message: (name) => `Reject ${name}'s registration? They will not be able to attend this programme.` },
  Waitlisted: { title: 'Waitlist registration', confirmText: 'Waitlist', type: 'warning', message: (name) => `Move ${name}'s registration to the waitlist?` },
};

export default function ProgrammeParticipants() {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    status: 'All',
    programmeId: 'All',
    from: '',
    to: '',
  });

  const { data: response, isPending, isError, refetch, isFetching } = useGetAllProgrammeRegistrations(filters);
  const { data: statsResponse } = useGetRegistrationStats();
  const { data: programmesResponse } = useGetPrograms({ page: 1, limit: 100 });
  const { mutateAsync: updateStatus, isPending: isUpdating } = useUpdateRegistrationStatus();

  const [selected, setSelected] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);

  const registrations = useMemo(() => toRegistrationArray(response), [response]);
  const pagination = response?.data?.pagination;
  const programmes = programmesResponse?.data?.programmes ?? [];

  const stats = statsResponse?.data ?? {};
  const statCards = [
    { label: 'Total registrations', value: stats.total ?? stats.totalRegistrations ?? 0, icon: ClipboardListIcon },
    { label: 'Pending', value: stats.pending ?? 0, icon: HourglassIcon, tone: 'accent' },
    { label: 'Approved', value: stats.approved ?? 0, icon: ThumbsUpIcon },
    { label: 'Rejected', value: stats.rejected ?? 0, icon: ThumbsDownIcon, tone: 'danger' },
    { label: 'Waitlisted', value: stats.waitlisted ?? 0, icon: ListChecksIcon, tone: 'neutral' },
    { label: 'Total attendance', value: stats.totalAttendance ?? stats.attendance ?? 0, icon: CalendarCheckIcon, tone: 'accent' },
  ];

  const requestStatusChange = (registration, status) => setPendingAction({ registration, status });

  const handleConfirmStatusChange = async () => {
    if (!pendingAction?.registration?._id) return;
    const { registration, status } = pendingAction;
    try {
      await updateStatus({ registrationId: registration._id, status });
      toast.success(`Registration marked as ${status.toLowerCase()}.`);
      setPendingAction(null);
      setSelected(null);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update the registration status.');
    }
  };

  const handleExport = () => {
    const rows = registrations.map((r) => ({
      Name: r.fullName,
      Email: r.email,
      Phone: r.phone,
      Programme: getRegistrationProgrammeTitle(r),
      Reference: r.registrationNumber ?? r.reference ?? '',
      'Registration date': formatRegistrationDate(r.createdAt),
      Status: r.status,
      Attendance: getRegistrationAttendanceStatus(r) ?? '',
      Community: r.community,
      Gender: r.gender,
      'Age range': r.ageRange,
    }));
    if (rows.length === 0) {
      toast.error('There are no registrations to export.');
      return;
    }
    exportCsv('bfcn-programme-participants.csv', rows);
    toast.success('Participants exported as CSV');
  };

  const ParticipantActions = ({ registration }) => (
    <div className="flex items-center gap-0.5">
      <Tooltip title="View details">
        <Button
          type="text"
          size="small"
          aria-label="View details"
          icon={<EyeIcon className="h-4 w-4" />}
          onClick={() => setSelected(registration)}
        />
      </Tooltip>
      <Tooltip title="Approve">
        <Button
          type="text"
          size="small"
          aria-label="Approve registration"
          icon={<CheckCircleIcon className="h-4 w-4 text-primary-600" />}
          onClick={() => requestStatusChange(registration, 'Approved')}
        />
      </Tooltip>
      <Tooltip title="Waitlist">
        <Button
          type="text"
          size="small"
          aria-label="Waitlist registration"
          icon={<PauseCircleIcon className="h-4 w-4 text-accent-600" />}
          onClick={() => requestStatusChange(registration, 'Waitlisted')}
        />
      </Tooltip>
      <Tooltip title="Reject">
        <Button
          type="text"
          size="small"
          danger
          aria-label="Reject registration"
          icon={<XCircleIcon className="h-4 w-4" />}
          onClick={() => requestStatusChange(registration, 'Rejected')}
        />
      </Tooltip>
    </div>
  );

  const tableColumns = [
    {
      accessorKey: 'fullName',
      header: 'Participant',
      cell: (info) => {
        const r = info.row?.original;
        const name = r?.fullName || 'Unnamed participant';
        const initials = name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
        return (
          <div className="flex items-center gap-3">
            <Avatar size={36} className="!bg-primary-50 !text-xs !font-semibold !text-primary-700">
              {initials}
            </Avatar>
            <div className="min-w-0">
              <p className="m-0 font-semibold text-gray-900">{name}</p>
              <p className="m-0 mt-0.5 max-w-[220px] truncate text-xs text-gray-500">{r?.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      cell: (info) => <span className="text-[13px] tabular-nums text-gray-700">{info.row?.original?.phone || '—'}</span>,
    },
    {
      accessorKey: 'programme',
      header: 'Programme',
      cell: (info) => {
        const r = info.row?.original;
        return (
          <p className="m-0 max-w-[240px] truncate text-[13px] font-medium text-gray-800">
            {getRegistrationProgrammeTitle(r)}
          </p>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Registered',
      cell: (info) => (
        <span className="text-[13px] text-gray-700">{formatRegistrationDate(info.row?.original?.createdAt)}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info) => {
        const status = info.row?.original?.status;
        return <span className={pillClass(registrationStatusTone(status))}>{status || 'Pending'}</span>;
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (info) => <ParticipantActions registration={info.row?.original} />,
    },
  ];

  const activeAction = pendingAction ? STATUS_ACTIONS[pendingAction.status] : null;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      <PageIntro
        title="Programme participants"
        description="Review, approve and manage programme registrations"
        actions={
          <Button
            size="large"
            icon={<ArrowPathIcon className="h-[18px] w-[18px]" />}
            loading={isFetching}
            onClick={() => refetch()}
          >
            Refresh
          </Button>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {statCards.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={Number(stat.value || 0).toLocaleString()}
            icon={stat.icon}
            tone={stat.tone}
          />
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="rounded-2xl border border-gray-200 bg-white p-4 md:p-5"
      >
        <div className="flex flex-col gap-3">
          <Input
            allowClear
            size="large"
            value={filters.search}
            onChange={(event) => setFilters((prev) => ({ ...prev, page: 1, search: event.target.value }))}
            placeholder="Search participants by name, email or phone..."
            prefix={<MagnifyingGlassIcon className="h-[18px] w-[18px] text-gray-400" />}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Select
              size="large"
              value={filters.programmeId}
              onChange={(value) => setFilters((prev) => ({ ...prev, page: 1, programmeId: value }))}
              className="min-w-52"
              aria-label="Programmes"
              options={[
                { value: 'All', label: 'All programmes' },
                ...programmes.map((p) => ({ value: p._id, label: p.title })),
              ]}
            />
            <Select
              size="large"
              value={filters.status}
              onChange={(value) => setFilters((prev) => ({ ...prev, page: 1, status: value }))}
              className="min-w-44"
              aria-label="Statuses"
              options={[
                { value: 'All', label: 'All statuses' },
                ...REGISTRATION_STATUSES.map((status) => ({ value: status, label: status })),
              ]}
            />
            <label className="flex items-center gap-2 text-[13px] text-gray-500">
              From
              <input
                type="date"
                value={filters.from}
                onChange={(event) => setFilters((prev) => ({ ...prev, page: 1, from: event.target.value }))}
                className="h-[38px] rounded-lg border border-gray-200 bg-white px-3 text-[13px] text-gray-700"
              />
            </label>
            <label className="flex items-center gap-2 text-[13px] text-gray-500">
              To
              <input
                type="date"
                value={filters.to}
                onChange={(event) => setFilters((prev) => ({ ...prev, page: 1, to: event.target.value }))}
                className="h-[38px] rounded-lg border border-gray-200 bg-white px-3 text-[13px] text-gray-700"
              />
            </label>
            {(filters.status !== 'All' || filters.programmeId !== 'All' || filters.from || filters.to) && (
              <Button
                size="large"
                onClick={() =>
                  setFilters({ page: 1, limit: filters.limit, search: '', status: 'All', programmeId: 'All', from: '', to: '' })
                }
              >
                Clear filters
              </Button>
            )}
            <div className="ms-auto">
              <Button
                size="large"
                icon={<ArrowDownTrayIcon className="h-[18px] w-[18px]" />}
                onClick={handleExport}
              >
                Export
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
        {isError ? (
          <p className="m-0 rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-700" role="alert">
            Programme registrations could not be loaded. Check that the registrations endpoint is available.
          </p>
        ) : (
          <SimpleTable
            data={registrations}
            columns={tableColumns}
            loading={isPending}
            pageSize={filters.limit}
            pagination={pagination}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            keyField="_id"
            emptyTitle="No registrations found"
            emptyDescription="Registrations will appear here once participants register for a programme."
          />
        )}
      </motion.div>

      <Drawer
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Participant registration</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              {selected?.fullName || 'Registration details'}
            </p>
          </div>
        }
        position="right"
        width={680}
      >
        <ParticipantDetails
          registration={selected}
          onClose={() => setSelected(null)}
          onApprove={(registration) => requestStatusChange(registration, 'Approved')}
          onReject={(registration) => requestStatusChange(registration, 'Rejected')}
          onWaitlist={(registration) => requestStatusChange(registration, 'Waitlisted')}
        />
      </Drawer>

      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmStatusChange}
        title={activeAction?.title || 'Update registration'}
        message={activeAction?.message(pendingAction?.registration?.fullName || 'this participant') || ''}
        type={activeAction?.type || 'warning'}
        confirmText={activeAction?.confirmText || 'Confirm'}
        loading={isUpdating}
      />
    </div>
  );
}
