import { useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  ArrowPathIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { Toaster } from 'sonner';
import { motion } from 'framer-motion';
import { Avatar, Button, Input, Select, Tooltip } from 'antd';
import {
  CalendarCheck as CalendarCheckIcon,
  CircleCheck as CircleCheckIcon,
  CircleSlash as CircleSlashIcon,
  ClipboardList as ClipboardListIcon,
} from 'lucide-react';
import { Drawer, ConfirmDialog, Dropdown, toast } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { PageIntro, StatCard, ViewToggle } from '../components/AdminUI';
import { MoreFiltersDrawer } from '../components/MoreFiltersDrawer';
import ParticipantDetails from './ParticipantDetails';
import { EditParticipantForm } from '../../../components/forms';
import {
  useGetAllProgrammeParticipants,
  useDeleteProgrammeRegistration,
  useSetRegistrationActive,
  useSetRegistrationAttendance,
} from '../../../api/programmeRegistration';
import { exportCsv } from '../../../utils/exportCsv';
import {
  REGISTRATION_ACTIVE_OPTIONS,
  attendanceBadge,
  attendanceOptions,
  formatRegistrationDate,
  getRegistrationIsActive,
  registrationStatusBadge,
  registrationStatusOptions,
  toRegistrationArray,
} from '../../../utils/programmeRegistration';

const ATTENDED_OPTIONS = [
  { value: 'true', label: 'Attended' },
  { value: 'false', label: 'Not attended' },
];

/** A clickable status badge that toggles the registration active/inactive. */
const StatusDropdown = ({ registration, onChange }) => {
  const active = getRegistrationIsActive(registration);
  return (
    <Dropdown
      items={registrationStatusOptions
        .filter((option) => option.value !== active)
        .map((option) => ({
          key: option.value,
          label: option.label,
          icon: option.icon,
          onClick: () => onChange(registration, option.value),
        }))}
      trigger={
        <span title="Change status" className={registrationStatusBadge(active)}>
          {active ? 'Active' : 'Inactive'}
        </span>
      }
    />
  );
};

/** A clickable attendance badge that toggles present/absent. */
const AttendanceDropdown = ({ registration, attended, onChange }) => (
  <Dropdown
    align="left"
    items={attendanceOptions
      .filter((option) => option.value !== attended)
      .map((option) => ({
        key: option.value,
        label: option.label,
        icon: option.icon,
        onClick: () => onChange(registration, option.value),
      }))}
    trigger={
      <span title="Mark attendance" className={attendanceBadge(attended)}>
        {attended ? 'Present' : 'Absent'}
      </span>
    }
  />
);

const ProgrammeParticipants = () => {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    status: 'All',
    community: 'All',
    attended: 'All',
  });

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [selected, setSelected] = useState(null);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [showEditDrawer, setShowEditDrawer] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [attendanceDraft, setAttendanceDraft] = useState({});

  const { status: statusFilter, ...serverFilters } = filters;
  const { data: response, isPending, isError, refetch, isFetching } = useGetAllProgrammeParticipants(serverFilters);

  const { mutateAsync: deleteRegistration, isPending: isDeleting } = useDeleteProgrammeRegistration();
  const { mutateAsync: setActive } = useSetRegistrationActive();
  const { mutateAsync: setAttendance } = useSetRegistrationAttendance();

  const registrations = useMemo(() => toRegistrationArray(response), [response]);
  const pagination = response?.data?.pagination;

  const rowAttended = (registration) =>
    registration._id in attendanceDraft
      ? attendanceDraft[registration._id]
      : registration?.attended === true;

  const stats = useMemo(() => ({
    total: pagination?.total ?? registrations.length,
    active: registrations.filter((r) => getRegistrationIsActive(r)).length,
    inactive: registrations.filter((r) => !getRegistrationIsActive(r)).length,
    attended: registrations.filter((r) => r?.attended === true).length,
  }), [registrations, pagination]);

  const statCards = [
    { label: 'Total registrations', value: stats.total, icon: ClipboardListIcon },
    { label: 'Active', value: stats.active, icon: CircleCheckIcon },
    { label: 'Inactive', value: stats.inactive, icon: CircleSlashIcon, tone: 'danger' },
    { label: 'Total attendance', value: stats.attended, icon: CalendarCheckIcon, tone: 'accent' },
  ];

  const visibleRegistrations = useMemo(() => {
    if (statusFilter === 'All') return registrations;
    const wantActive = statusFilter === 'Active';
    return registrations.filter((r) => getRegistrationIsActive(r) === wantActive);
  }, [registrations, statusFilter]);

  const communityOptions = useMemo(
    () => [...new Set(registrations.map((r) => r?.community).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [registrations],
  );

  const activeFilterCount = [filters.community !== 'All', filters.attended !== 'All'].filter(Boolean).length;

  const handleViewDetails = (registration) => {
    setSelected(registration);
    setShowDetailsDrawer(true);
  };

  const handleEdit = (registration) => {
    setSelected(registration);
    setShowDetailsDrawer(false);
    setShowEditDrawer(true);
  };

  const closeDrawers = () => {
    setShowDetailsDrawer(false);
    setShowEditDrawer(false);
    setTimeout(() => setSelected(null), 300);
  };

  const handleChangeStatus = async (registration, isActive) => {
    if (!registration?._id) return;
    try {
      const res = await setActive({ registrationId: registration._id, isActive });
      toast.success(res?.message || (isActive ? 'Registration activated.' : 'Registration deactivated.'));
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update the registration.');
    }
  };

  const handleAttendanceChange = async (registration, attended) => {
    setAttendanceDraft((prev) => ({ ...prev, [registration._id]: attended }));
    try {
      await setAttendance({ registrationId: registration._id, attended });
      toast.success(attended ? 'Marked as present.' : 'Marked as absent.');
    } catch (error) {
      setAttendanceDraft((prev) => {
        const next = { ...prev };
        delete next[registration._id];
        return next;
      });
      toast.error(error?.response?.data?.message || 'Failed to update attendance.');
    }
  };

  const confirmDelete = (registration) => {
    setSelected(registration);
    setShowDeleteDialog(true);
  };

  const handleDelete = async () => {
    if (!selected?._id) return;
    try {
      const res = await deleteRegistration(selected._id);
      toast.success(res?.message || 'Registration removed successfully.');
      setShowDeleteDialog(false);
      setSelected(null);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to remove the registration.');
    }
  };

  const handleExport = () => {
    const rows = visibleRegistrations.map((r) => ({
      Name: r.fullName,
      Programme: r.programmeTitle,
      Email: r.email,
      Phone: r.phone,
      Community: r.community,
      Status: getRegistrationIsActive(r) ? 'Active' : 'Inactive',
      Attendance: rowAttended(r) ? 'Present' : 'Absent',
      'Registration date': formatRegistrationDate(r.createdAt),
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
        <Button type="text" size="small" aria-label="View details" icon={<EyeIcon className="h-4 w-4" />} onClick={() => handleViewDetails(registration)} />
      </Tooltip>
      <Tooltip title="Edit participant">
        <Button type="text" size="small" aria-label="Edit participant" icon={<PencilIcon className="h-4 w-4" />} onClick={() => handleEdit(registration)} />
      </Tooltip>
      <Tooltip title="Remove registration">
        <Button
          type="text"
          size="small"
          danger
          aria-label="Remove registration"
          icon={<TrashIcon className="h-4 w-4" />}
          onClick={() => confirmDelete(registration)}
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
      accessorKey: 'programmeTitle',
      header: 'Programme',
      cell: (info) => {
        const r = info.row?.original;
        const name = r?.programmeTitle || 'Unnamed Program';
        return (
          <div className="flex items-center gap-3">
            <div className="min-w-0">
              <p className="m-0 font-semibold text-gray-900">{name}</p>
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
      accessorKey: 'community',
      header: 'Community',
      cell: (info) => <span className="text-[13px] text-gray-700">{info.row?.original?.community || '—'}</span>,
    },
    {
      accessorKey: 'createdAt',
      header: 'Registered',
      cell: (info) => <span className="text-[13px] text-gray-700">{formatRegistrationDate(info.row?.original?.createdAt)}</span>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info) => <StatusDropdown registration={info.row?.original} onChange={handleChangeStatus} />,
    },
    {
      accessorKey: 'attended',
      header: 'Attendance',
      cell: (info) => {
        const r = info.row?.original;
        return <AttendanceDropdown registration={r} attended={rowAttended(r)} onChange={handleAttendanceChange} />;
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (info) => <ParticipantActions registration={info.row?.original} />,
    },
  ];

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      <PageIntro
        title="Programme participants"
        description="Manage registrations — every registration is active until deactivated"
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
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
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
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <Input
            allowClear
            size="large"
            value={filters.search}
            onChange={(event) => setFilters((prev) => ({ ...prev, page: 1, search: event.target.value }))}
            placeholder="Search participants by name or community..."
            prefix={<MagnifyingGlassIcon className="h-[18px] w-[18px] text-gray-400" />}
            className="min-w-0 flex-1"
          />
          <div className="flex flex-wrap gap-3">
            <Select
              size="large"
              value={filters.status}
              onChange={(value) => setFilters((prev) => ({ ...prev, page: 1, status: value }))}
              className="min-w-40"
              aria-label="Status"
              options={REGISTRATION_ACTIVE_OPTIONS.map((value) => ({
                value,
                label: value === 'All' ? 'All statuses' : value,
              }))}
            />
            <Button
              size="large"
              icon={<FunnelIcon className="h-[18px] w-[18px]" />}
              onClick={() => setFiltersOpen(true)}
            >
              More filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </Button>
            <ViewToggle viewMode={viewMode} onChange={setViewMode} />
            <Button
              size="large"
              icon={<ArrowDownTrayIcon className="h-[18px] w-[18px]" />}
              onClick={handleExport}
            >
              Export
            </Button>
          </div>
        </div>
      </motion.div>

      {isError ? (
        <p className="m-0 rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-700" role="alert">
          Programme registrations could not be loaded. Check that the registrations endpoint is available.
        </p>
      ) : viewMode === 'list' ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <SimpleTable
            data={visibleRegistrations}
            columns={tableColumns}
            loading={isPending}
            pageSize={filters.limit}
            pagination={pagination}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            keyField="_id"
            emptyTitle="No registrations found"
            emptyDescription="Registrations will appear here once participants register for a programme."
          />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {visibleRegistrations.length === 0 && !isPending && (
            <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-12 text-center">
              <p className="m-0 font-semibold text-gray-900">No registrations found</p>
              <p className="m-0 mt-1 text-sm text-gray-500">Try adjusting your search or filters.</p>
            </div>
          )}
          {visibleRegistrations.map((registration) => {
            const name = registration.fullName || 'Unnamed participant';
            const initials = name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
            return (
              <article key={registration._id} className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-5 transition-transform hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm">
                <div className="mb-4 flex items-center gap-3">
                  <Avatar size={44} className="!bg-primary-50 !text-sm !font-bold !text-primary-700">
                    {initials}
                  </Avatar>
                  <div className="min-w-0">
                    <p className="m-0 truncate font-semibold text-gray-900">{name}</p>
                    <p className="m-0 truncate text-xs text-gray-500">{registration.email}</p>
                  </div>
                </div>
                <div className="space-y-1 text-xs text-gray-600">
                  {registration.phone && <p className="m-0">{registration.phone}</p>}
                  {registration.community && <p className="m-0 text-gray-400">{registration.community}</p>}
                  <p className="m-0 text-gray-400">Registered {formatRegistrationDate(registration.createdAt)}</p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusDropdown registration={registration} onChange={handleChangeStatus} />
                  <AttendanceDropdown registration={registration} attended={rowAttended(registration)} onChange={handleAttendanceChange} />
                </div>
                <div className="mt-auto flex items-center justify-end gap-0.5 border-t border-gray-100 pt-4 mt-4">
                  <Tooltip title="View details"><Button type="text" size="small" icon={<EyeIcon className="h-4 w-4" />} onClick={() => handleViewDetails(registration)} /></Tooltip>
                  <Tooltip title="Edit participant"><Button type="text" size="small" icon={<PencilIcon className="h-4 w-4" />} onClick={() => handleEdit(registration)} /></Tooltip>
                  <Tooltip title="Remove registration"><Button type="text" size="small" danger icon={<TrashIcon className="h-4 w-4" />} onClick={() => confirmDelete(registration)} /></Tooltip>
                </div>
              </article>
            );
          })}
        </motion.div>
      )}

      <Drawer
        isOpen={showDetailsDrawer}
        onClose={closeDrawers}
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
          onClose={closeDrawers}
          onEdit={() => handleEdit(selected)}
          onChangeStatus={handleChangeStatus}
          onChangeAttendance={handleAttendanceChange}
          onRemove={() => confirmDelete(selected)}
        />
      </Drawer>

      <Drawer
        isOpen={showEditDrawer}
        onClose={closeDrawers}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Edit participant</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Update this registration's details
            </p>
          </div>
        }
        position="right"
        width={680}
      >
        <EditParticipantForm
          registration={selected}
          onClose={closeDrawers}
          onSubmitted={closeDrawers}
        />
      </Drawer>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelected(null);
        }}
        onConfirm={handleDelete}
        title="Remove registration"
        message={`Are you sure you want to remove ${selected?.fullName ?? 'this registration'}? This action cannot be undone.`}
        type="danger"
        confirmText="Remove"
        loading={isDeleting}
      />

      <MoreFiltersDrawer
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={[
          {
            key: 'community',
            label: 'Community',
            placeholder: 'All communities',
            options: communityOptions,
            description: 'Filter participants by community or residential area',
          },
          {
            key: 'attended',
            label: 'Attendance',
            placeholder: 'All attendance',
            options: ATTENDED_OPTIONS,
            description: 'Filter participants who have attended or not',
          },
        ]}
        filterValues={{
          community: filters.community ?? 'All',
          attended: filters.attended ?? 'All',
        }}
        onFilterChange={(key, value) => {
          setFilters((prev) => ({ ...prev, page: 1, [key]: value === 'All' ? 'All' : value }));
        }}
        onReset={() => {
          setFilters((prev) => ({ ...prev, page: 1, community: 'All', attended: 'All' }));
        }}
        title="Participant Filters"
        subtitle="Refine your participant search with these filters"
        activeFilterCount={activeFilterCount}
        resultCount={pagination?.total}
        resultLabel="participants"
      />
    </div>
  );
};

export default ProgrammeParticipants;
