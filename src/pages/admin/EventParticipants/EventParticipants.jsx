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
import EventParticipantDetails from './EventParticipantDetails';
import EditEventParticipantForm from './EditEventParticipantForm';
import { dummyEventParticipants, eventOptions } from './dummyEventParticipants';
import { exportCsv } from '../../../utils/exportCsv';
import {
  REGISTRATION_ACTIVE_OPTIONS,
  attendanceBadge,
  attendanceOptions,
  formatRegistrationDate,
  getRegistrationIsActive,
  registrationStatusBadge,
  registrationStatusOptions,
} from '../../../utils/programmeRegistration';

const ATTENDED_OPTIONS = [
  { value: 'true', label: 'Attended' },
  { value: 'false', label: 'Not attended' },
];

/** A clickable status badge that toggles the participant active/inactive. */
const StatusDropdown = ({ participant, onChange }) => {
  const active = getRegistrationIsActive(participant);
  return (
    <Dropdown
      items={registrationStatusOptions
        .filter((option) => option.value !== active)
        .map((option) => ({
          key: option.value,
          label: option.label,
          icon: option.icon,
          onClick: () => onChange(participant, option.value),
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
const AttendanceDropdown = ({ participant, attended, onChange }) => (
  <Dropdown
    align="left"
    items={attendanceOptions
      .filter((option) => option.value !== attended)
      .map((option) => ({
        key: option.value,
        label: option.label,
        icon: option.icon,
        onClick: () => onChange(participant, option.value),
      }))}
    trigger={
      <span title="Mark attendance" className={attendanceBadge(attended)}>
        {attended ? 'Present' : 'Absent'}
      </span>
    }
  />
);

const EventParticipants = () => {
  const [participants, setParticipants] = useState(dummyEventParticipants);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    status: 'All',
    event: 'All',
    attended: 'All',
  });

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [selected, setSelected] = useState(null);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [showEditDrawer, setShowEditDrawer] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { status: statusFilter, event: eventFilter, attended: attendedFilter, search, page, limit } = filters;

  const filteredParticipants = useMemo(() => {
    const term = search.trim().toLowerCase();
    return participants.filter((participant) => {
      const matchesSearch =
        !term ||
        participant.fullName?.toLowerCase().includes(term) ||
        participant.email?.toLowerCase().includes(term) ||
        participant.community?.toLowerCase().includes(term);
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active') === getRegistrationIsActive(participant);
      const matchesEvent = eventFilter === 'All' || participant.eventTitle === eventFilter;
      const matchesAttended =
        attendedFilter === 'All' ||
        (attendedFilter === 'true') === (participant.attended === true);
      return matchesSearch && matchesStatus && matchesEvent && matchesAttended;
    });
  }, [participants, search, statusFilter, eventFilter, attendedFilter]);

  const total = filteredParticipants.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(page, totalPages);
  const visibleParticipants = useMemo(
    () => filteredParticipants.slice((currentPage - 1) * limit, currentPage * limit),
    [filteredParticipants, currentPage, limit],
  );

  const stats = useMemo(() => ({
    total: participants.length,
    active: participants.filter((p) => getRegistrationIsActive(p)).length,
    inactive: participants.filter((p) => !getRegistrationIsActive(p)).length,
    attended: participants.filter((p) => p?.attended === true).length,
  }), [participants]);

  const statCards = [
    { label: 'Total registrations', value: stats.total, icon: ClipboardListIcon },
    { label: 'Active', value: stats.active, icon: CircleCheckIcon },
    { label: 'Inactive', value: stats.inactive, icon: CircleSlashIcon, tone: 'danger' },
    { label: 'Total attendance', value: stats.attended, icon: CalendarCheckIcon, tone: 'accent' },
  ];

  const activeFilterCount = [eventFilter !== 'All', attendedFilter !== 'All'].filter(Boolean).length;

  const resetPage = (patch) => setFilters((prev) => ({ ...prev, page: 1, ...patch }));

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      toast.success('Participant list refreshed');
    }, 600);
  };

  const handleViewDetails = (participant) => {
    setSelected(participant);
    setShowDetailsDrawer(true);
  };

  const handleEdit = (participant) => {
    setSelected(participant);
    setShowDetailsDrawer(false);
    setShowEditDrawer(true);
  };

  const closeDrawers = () => {
    setShowDetailsDrawer(false);
    setShowEditDrawer(false);
    setTimeout(() => setSelected(null), 300);
  };

  const handleChangeStatus = (participant, isActive) => {
    setParticipants((prev) =>
      prev.map((p) => (p._id === participant._id ? { ...p, isActive } : p)),
    );
    toast.success(isActive ? 'Registration activated.' : 'Registration deactivated.');
  };

  const handleAttendanceChange = (participant, attended) => {
    setParticipants((prev) =>
      prev.map((p) => (p._id === participant._id ? { ...p, attended } : p)),
    );
    toast.success(attended ? 'Marked as present.' : 'Marked as absent.');
  };

  const handleSaveEdit = (patch) => {
    setParticipants((prev) =>
      prev.map((p) => (p._id === selected?._id ? { ...p, ...patch } : p)),
    );
  };

  const confirmDelete = (participant) => {
    setSelected(participant);
    setShowDeleteDialog(true);
  };

  const handleDelete = () => {
    if (!selected?._id) return;
    setParticipants((prev) => prev.filter((p) => p._id !== selected._id));
    toast.success('Participant removed successfully.');
    setShowDeleteDialog(false);
    setSelected(null);
  };

  const handleExport = () => {
    const rows = filteredParticipants.map((p) => ({
      Name: p.fullName,
      Event: p.eventTitle,
      Email: p.email,
      Phone: p.phone,
      Community: p.community,
      Status: getRegistrationIsActive(p) ? 'Active' : 'Inactive',
      Attendance: p.attended ? 'Present' : 'Absent',
      'Registration date': formatRegistrationDate(p.createdAt),
    }));
    if (rows.length === 0) {
      toast.error('There are no participants to export.');
      return;
    }
    exportCsv('bfcn-event-participants.csv', rows);
    toast.success('Participants exported as CSV');
  };

  const ParticipantActions = ({ participant }) => (
    <div className="flex items-center gap-0.5">
      <Tooltip title="View details">
        <Button type="text" size="small" aria-label="View details" icon={<EyeIcon className="h-4 w-4" />} onClick={() => handleViewDetails(participant)} />
      </Tooltip>
      <Tooltip title="Edit participant">
        <Button type="text" size="small" aria-label="Edit participant" icon={<PencilIcon className="h-4 w-4" />} onClick={() => handleEdit(participant)} />
      </Tooltip>
      <Tooltip title="Remove participant">
        <Button
          type="text"
          size="small"
          danger
          aria-label="Remove participant"
          icon={<TrashIcon className="h-4 w-4" />}
          onClick={() => confirmDelete(participant)}
        />
      </Tooltip>
    </div>
  );

  const tableColumns = [
    {
      accessorKey: 'fullName',
      header: 'Participant',
      cell: (info) => {
        const p = info.row?.original;
        const name = p?.fullName || 'Unnamed participant';
        const initials = name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
        return (
          <div className="flex items-center gap-3">
            <Avatar size={36} className="!bg-primary-50 !text-xs !font-semibold !text-primary-700">
              {initials}
            </Avatar>
            <div className="min-w-0">
              <p className="m-0 font-semibold text-gray-900">{name}</p>
              <p className="m-0 mt-0.5 max-w-[220px] truncate text-xs text-gray-500">{p?.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'eventTitle',
      header: 'Event',
      cell: (info) => {
        const p = info.row?.original;
        return (
          <div className="min-w-0">
            <p className="m-0 font-semibold text-gray-900">{p?.eventTitle || 'Unnamed event'}</p>
            <p className="m-0 mt-0.5 text-xs text-gray-500">{p?.eventVenue}</p>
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
      cell: (info) => <StatusDropdown participant={info.row?.original} onChange={handleChangeStatus} />,
    },
    {
      accessorKey: 'attended',
      header: 'Attendance',
      cell: (info) => {
        const p = info.row?.original;
        return <AttendanceDropdown participant={p} attended={p?.attended === true} onChange={handleAttendanceChange} />;
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (info) => <ParticipantActions participant={info.row?.original} />,
    },
  ];

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      <PageIntro
        title="Event participants"
        description="Manage event registrations — every registration is active until deactivated"
        actions={
          <Button
            size="large"
            icon={<ArrowPathIcon className="h-[18px] w-[18px]" />}
            loading={refreshing}
            onClick={handleRefresh}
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
            onChange={(event) => resetPage({ search: event.target.value })}
            placeholder="Search participants by name or community..."
            prefix={<MagnifyingGlassIcon className="h-[18px] w-[18px] text-gray-400" />}
            className="min-w-0 flex-1"
          />
          <div className="flex flex-wrap gap-3">
            <Select
              size="large"
              value={filters.status}
              onChange={(value) => resetPage({ status: value })}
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

      {viewMode === 'list' ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <SimpleTable
            data={visibleParticipants}
            columns={tableColumns}
            pagination={{ page: currentPage, limit, total, totalPages }}
            onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
            keyField="_id"
            emptyTitle="No participants found"
            emptyDescription="Participants will appear here once people register for an event."
          />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {visibleParticipants.length === 0 && (
            <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-12 text-center">
              <p className="m-0 font-semibold text-gray-900">No participants found</p>
              <p className="m-0 mt-1 text-sm text-gray-500">Try adjusting your search or filters.</p>
            </div>
          )}
          {visibleParticipants.map((participant) => {
            const name = participant.fullName || 'Unnamed participant';
            const initials = name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
            return (
              <article key={participant._id} className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-5 transition-transform hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm">
                <div className="mb-4 flex items-center gap-3">
                  <Avatar size={44} className="!bg-primary-50 !text-sm !font-bold !text-primary-700">
                    {initials}
                  </Avatar>
                  <div className="min-w-0">
                    <p className="m-0 truncate font-semibold text-gray-900">{name}</p>
                    <p className="m-0 truncate text-xs text-gray-500">{participant.email}</p>
                  </div>
                </div>
                <div className="space-y-1 text-xs text-gray-600">
                  {participant.eventTitle && <p className="m-0 font-medium text-gray-700">{participant.eventTitle}</p>}
                  {participant.phone && <p className="m-0">{participant.phone}</p>}
                  {participant.community && <p className="m-0 text-gray-400">{participant.community}</p>}
                  <p className="m-0 text-gray-400">Registered {formatRegistrationDate(participant.createdAt)}</p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusDropdown participant={participant} onChange={handleChangeStatus} />
                  <AttendanceDropdown participant={participant} attended={participant?.attended === true} onChange={handleAttendanceChange} />
                </div>
                <div className="mt-auto flex items-center justify-end gap-0.5 border-t border-gray-100 pt-4 mt-4">
                  <Tooltip title="View details"><Button type="text" size="small" icon={<EyeIcon className="h-4 w-4" />} onClick={() => handleViewDetails(participant)} /></Tooltip>
                  <Tooltip title="Edit participant"><Button type="text" size="small" icon={<PencilIcon className="h-4 w-4" />} onClick={() => handleEdit(participant)} /></Tooltip>
                  <Tooltip title="Remove participant"><Button type="text" size="small" danger icon={<TrashIcon className="h-4 w-4" />} onClick={() => confirmDelete(participant)} /></Tooltip>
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
        <EventParticipantDetails
          participant={selected}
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
              Update this participant's details
            </p>
          </div>
        }
        position="right"
        width={680}
      >
        <EditEventParticipantForm
          participant={selected}
          onClose={closeDrawers}
          onSave={handleSaveEdit}
        />
      </Drawer>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelected(null);
        }}
        onConfirm={handleDelete}
        title="Remove participant"
        message={`Are you sure you want to remove ${selected?.fullName ?? 'this participant'}? This action cannot be undone.`}
        type="danger"
        confirmText="Remove"
      />

      <MoreFiltersDrawer
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={[
          {
            key: 'event',
            label: 'Event',
            placeholder: 'All events',
            options: eventOptions,
            description: 'Filter participants by the event they registered for',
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
          event: filters.event ?? 'All',
          attended: filters.attended ?? 'All',
        }}
        onFilterChange={(key, value) => resetPage({ [key]: value === 'All' ? 'All' : value })}
        onReset={() => resetPage({ event: 'All', attended: 'All' })}
        title="Participant Filters"
        subtitle="Refine your participant search with these filters"
        activeFilterCount={activeFilterCount}
        resultCount={total}
        resultLabel="participants"
      />
    </div>
  );
};

export default EventParticipants;
