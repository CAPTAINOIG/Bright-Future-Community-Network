import { useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CalendarDaysIcon,
  MapPinIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { Drawer, ConfirmDialog, Dropdown } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { motion } from 'framer-motion';
import { Button, Input, Select, Tooltip } from 'antd';
import { Toaster, toast } from 'sonner';
import {
  Activity as ActivityIcon,
  BookOpen as BookOpenIcon,
  CalendarClock as CalendarClockIcon,
  CalendarDays,
  Users as UsersIcon,
  MapPin,
  DollarSign,
  Clock3,
} from 'lucide-react';
import { PageIntro, StatCard, pillClass, ViewToggle } from '../components/AdminUI';
import { MoreFiltersDrawer } from '../components/MoreFiltersDrawer';
import { ProgrammeForm, EditProgrammeForm } from '../../../components/forms';
import ProgrammeDetails from './ProgrammeDetails';
import { useGetPrograms, useUpdateProgram, useDeleteProgram } from '../../../api/program';
import { exportCsv } from '../../../utils/exportCsv';

const programmeTypeOptions = [
  'Seminar',
  'Training',
  'Workshop',
  'Conference',
  'Outreach',
  'Community Engagement',
  'Mentorship',
  'others',
];

const statusOptions = ['Pending', 'Ongoing', 'Completed', 'Cancelled'];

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

export default function ProgrammeManagement() {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    status: undefined,
    location: undefined,
    programmeType: undefined,
    coordinator: undefined,
  });

  const { data: response, isPending: programmesLoading } = useGetPrograms(filters);
  const rawProgrammes = Array.isArray(response?.data?.programmes)
    ? response.data.programmes
    : Array.isArray(response?.data?.program)
      ? response.data.program
      : [];
  const pagination = response?.data?.pagination;

  const { mutateAsync: updateProgram } = useUpdateProgram();
  const { mutateAsync: deleteProgram, isPending: isDeleting } = useDeleteProgram();

  const [showCreateDrawer, setShowCreateDrawer] = useState(false);
  const [showEditDrawer, setShowEditDrawer] = useState(false);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedProgramme, setSelectedProgramme] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const locationOptions = useMemo(
    () => [...new Set(rawProgrammes.map((p) => p?.location).filter(Boolean))].sort(),
    [rawProgrammes]
  );

  const coordinatorOptions = useMemo(
    () => [...new Set(rawProgrammes.map((p) => p?.coordinator).filter(Boolean))].sort(),
    [rawProgrammes]
  );

  const activeFilterCount = [filters.coordinator].filter(Boolean).length;

  const totalProgrammes = pagination?.total ?? rawProgrammes.length;
  const ongoingCount = rawProgrammes.filter((p) => p?.status === 'Ongoing').length;
  const pendingCount = rawProgrammes.filter((p) => p?.status === 'Pending').length;
  const plannedCapacity = rawProgrammes.reduce((sum, p) => sum + (Number(p?.participant) || 0), 0);

  const openAddProgramme = () => {
    setSelectedProgramme(null);
    setShowCreateDrawer(true);
  };

  const handleEdit = (programme) => {
    setSelectedProgramme(programme);
    setShowDetailsDrawer(false);
    setShowEditDrawer(true);
  };

  const closeCreateDrawer = () => {
    setShowCreateDrawer(false);
    setTimeout(() => setSelectedProgramme(null), 300);
  };

  const closeEditDrawer = () => {
    setShowEditDrawer(false);
    setTimeout(() => setSelectedProgramme(null), 300);
  };

  const handleViewDetails = (programme) => {
    setSelectedProgramme(programme);
    setShowDetailsDrawer(true);
  };

  const closeDetailsDrawer = () => {
    setShowDetailsDrawer(false);
    setTimeout(() => setSelectedProgramme(null), 300);
  };

  const handleChangeStatus = async (programme, status) => {
    if (!programme?._id) return;
    try {
      await updateProgram({ id: programme._id, status });
      toast.success(`Programme marked as ${status.toLowerCase()}.`);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update programme.');
    }
  };

  const handleDelete = async () => {
    if (!selectedProgramme?._id) return;
    try {
      const res = await deleteProgram(selectedProgramme._id);
      toast.success(res?.message || 'Programme deleted successfully!');
      setShowDeleteDialog(false);
      setSelectedProgramme(null);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to delete programme.');
    }
  };

  const ProgrammeActions = ({ programme }) => (
    <div className="flex items-center gap-0.5">
      <Tooltip title="View details">
        <Button
          type="text"
          size="small"
          aria-label="View details"
          icon={<EyeIcon className="h-4 w-4" />}
          onClick={() => handleViewDetails(programme)}
        />
      </Tooltip>
      <Tooltip title="Edit programme">
        <Button
          type="text"
          size="small"
          aria-label="Edit programme"
          icon={<PencilIcon className="h-4 w-4" />}
          onClick={() => handleEdit(programme)}
        />
      </Tooltip>
      <Tooltip title="Delete programme">
        <Button
          type="text"
          size="small"
          danger
          aria-label="Delete programme"
          icon={<TrashIcon className="h-4 w-4" />}
          onClick={() => {
            setSelectedProgramme(programme);
            setShowDeleteDialog(true);
          }}
        />
      </Tooltip>
    </div>
  );

  const tableColumns = [
    {
      accessorKey: 'title',
      header: 'Programme',
      cell: (info) => {
        const p = info.row?.original;
        return (
          <div>
            <p className="m-0 font-semibold text-gray-900">{p?.title}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {p?.programmeType && <span className={pillClass('neutral')}>{p.programmeType}</span>}
              <p className="m-0 inline-flex items-center gap-1 text-xs text-gray-500">
                <CalendarDaysIcon className="h-3 w-3" />
                {formatDate(p?.startDate)} — {formatDate(p?.endDate)}
              </p>
            </div>
          </div>
        );
      },
    },
    { accessorKey: 'coordinator', header: 'Coordinator', cell: (info) => info.row?.original?.coordinator || '—' },
    {
      accessorKey: 'location',
      header: 'Location',
      cell: (info) => (
        <p className="m-0 max-w-[200px] truncate text-[13px] text-gray-700">
          {info.row?.original?.location || '—'}
        </p>
      ),
    },
    {
      accessorKey: 'participant',
      header: 'Expected',
      cell: (info) => (
        <span className="text-[13px] tabular-nums text-gray-700">
          {(Number(info.row?.original?.participant) || 0).toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: 'registrationFee',
      header: 'Fee',
      cell: (info) => {
        const fee = info.row?.original?.registrationFee;
        return Number(fee) === 0 ? (
          <span className={pillClass('success')}>Free</span>
        ) : (
          <span className="text-[13px] tabular-nums text-gray-700">{formatCurrency(fee)}</span>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info) => {
        const programme = info.row?.original;
        return (
          <Dropdown
            items={statusOptions
              .filter((option) => option !== programme?.status)
              .map((option) => ({
                key: option,
                label: option,
                onClick: () => handleChangeStatus(programme, option),
              }))}
            trigger={
              <span
                title="Change status"
                className={pillClass(statusTone[programme?.status] || 'neutral')}
              >
                {programme?.status || 'Pending'}
              </span>
            }
          />
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (info) => <ProgrammeActions programme={info.row?.original} />,
    },
  ];

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      <PageIntro
        title="Programme management"
        description="Plan and manage BFCN programmes"
        actions={
          <Button
            type="primary"
            size="large"
            icon={<PlusIcon className="h-5 w-5" />}
            onClick={openAddProgramme}
          >
            New programme
          </Button>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[
          { label: 'Total programmes', value: totalProgrammes, change: 'Listed', icon: BookOpenIcon },
          { label: 'Ongoing', value: ongoingCount, change: 'In progress', icon: ActivityIcon },
          { label: 'Pending', value: pendingCount, change: 'Awaiting', icon: CalendarClockIcon, tone: 'accent' },
          { label: 'Expected participants', value: plannedCapacity, change: 'Planned on this page', icon: UsersIcon, tone: 'accent' },
        ].map((stat, index) => (
          <StatCard key={index} label={stat.label} value={stat.value.toLocaleString()} hint={stat.change} icon={stat.icon} tone={stat.tone} />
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
            onChange={(event) => setFilters({ ...filters, page: 1, search: event.target.value })}
            placeholder="Search programmes by title, coordinator, location..."
            prefix={<MagnifyingGlassIcon className="h-[18px] w-[18px] text-gray-400" />}
            className="min-w-0 flex-1"
          />
          <div className="flex flex-wrap gap-3 items-center">
            <Select
              size="large"
              value={filters.programmeType ?? 'All'}
              onChange={(value) =>
                setFilters({ ...filters, page: 1, programmeType: value === 'All' ? undefined : value })
              }
              className="min-w-44"
              aria-label="Types"
              options={['All', ...programmeTypeOptions].map((option) => ({
                value: option,
                label: option === 'All' ? 'All types' : option,
              }))}
            />
            <Select
              size="large"
              value={filters.status ?? 'All'}
              onChange={(value) =>
                setFilters({ ...filters, page: 1, status: value === 'All' ? undefined : value })
              }
              className="min-w-40"
              aria-label="Statuses"
              options={['All', ...statusOptions].map((option) => ({
                value: option,
                label: option === 'All' ? 'All statuses' : option,
              }))}
            />
            <Select
              size="large"
              value={filters.location ?? 'All'}
              onChange={(value) =>
                setFilters({ ...filters, page: 1, location: value === 'All' ? undefined : value })
              }
              className="min-w-44"
              aria-label="Locations"
              options={['All', ...locationOptions].map((option) => ({
                value: option,
                label: option === 'All' ? 'All locations' : option,
              }))}
            />
            <Button
              size="large"
              icon={<FunnelIcon className="h-[18px] w-[18px]" />}
              onClick={() => setFiltersOpen(true)}
            >
              More filters
              {activeFilterCount > 0 && (
                <span className="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700">
                  {activeFilterCount}
                </span>
              )}
            </Button>
            <ViewToggle viewMode={viewMode} onChange={setViewMode} />
            <Button
              size="large"
              icon={<ArrowDownTrayIcon className="h-[18px] w-[18px]" />}
              onClick={() => {
                exportCsv('bfcn-programmes.csv', rawProgrammes);
                toast.success('Programmes exported as CSV');
              }}
            >
              Export
            </Button>
          </div>
        </div>
      </motion.div>

      {viewMode === 'list' ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <SimpleTable
            data={rawProgrammes}
            columns={tableColumns}
            loading={programmesLoading}
            pageSize={filters.limit}
            pagination={pagination}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            keyField="_id"
            emptyTitle="No programmes found"
            emptyDescription="Try adjusting your search or filter criteria."
          />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {rawProgrammes.length === 0 && !programmesLoading && (
            <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-12 text-center">
              <p className="m-0 font-semibold text-gray-900">No programmes found</p>
              <p className="m-0 mt-1 text-sm text-gray-500">Try adjusting your search or filter criteria.</p>
            </div>
          )}
          {rawProgrammes.map((p) => (
            <article key={p._id} className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-transform hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm">
              <div className="p-5 pb-4">
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className={pillClass(statusTone[p.status] || 'neutral')}>{p.status || 'Pending'}</span>
                  {p.programmeType && <span className={pillClass('neutral')}>{p.programmeType}</span>}
                </div>
                <h3 className="m-0 text-[15px] font-semibold leading-snug text-gray-900 line-clamp-2">{p.title}</h3>
                {p.coordinator && <p className="m-0 mt-2 text-xs text-gray-500">Coordinator: {p.coordinator}</p>}
              </div>
              <div className="flex flex-col gap-1.5 px-5 pb-4 text-xs text-gray-500">
                {p.location && <span className="flex items-center gap-1.5"><MapPin size={13} className="shrink-0 text-gray-400" />{p.location}</span>}
                <span className="flex items-center gap-1.5"><CalendarDays size={13} className="shrink-0 text-gray-400" />{formatDate(p.startDate)} — {formatDate(p.endDate)}</span>
                <span className="flex items-center gap-1.5"><UsersIcon size={13} className="shrink-0 text-gray-400" />Target: {(Number(p.participant) || 0).toLocaleString()}</span>
                <span className="flex items-center gap-1.5"><DollarSign size={13} className="shrink-0 text-gray-400" />{Number(p.registrationFee) === 0 ? <span className={pillClass('success')}>Free</span> : formatCurrency(p.registrationFee)}</span>
              </div>
              <div className="mt-auto flex items-center justify-end gap-0.5 border-t border-gray-100 px-4 py-3">
                <Tooltip title="View details"><Button type="text" size="small" icon={<EyeIcon className="h-4 w-4" />} onClick={() => handleViewDetails(p)} /></Tooltip>
                <Tooltip title="Edit programme"><Button type="text" size="small" icon={<PencilIcon className="h-4 w-4" />} onClick={() => handleEdit(p)} /></Tooltip>
                <Tooltip title="Delete programme"><Button type="text" size="small" danger icon={<TrashIcon className="h-4 w-4" />} onClick={() => { setSelectedProgramme(p); setShowDeleteDialog(true); }} /></Tooltip>
              </div>
            </article>
          ))}
        </motion.div>
      )}

      <Drawer
        isOpen={showCreateDrawer}
        onClose={closeCreateDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Create new programme</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Add a new training, workshop, or outreach programme
            </p>
          </div>
        }
        position="right"
        width={720}
      >
        <ProgrammeForm onClose={closeCreateDrawer} onSubmitted={closeCreateDrawer} />
      </Drawer>

      <Drawer
        isOpen={showEditDrawer}
        onClose={closeEditDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Edit programme</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Update programme details
            </p>
          </div>
        }
        position="right"
        width={720}
      >
        {selectedProgramme && (
          <EditProgrammeForm
            key={selectedProgramme._id}
            programme={selectedProgramme}
            onClose={closeEditDrawer}
            onSubmitted={closeEditDrawer}
          />
        )}
      </Drawer>

      <Drawer
        isOpen={showDetailsDrawer}
        onClose={closeDetailsDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Programme details</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              {selectedProgramme?.title || 'Programme overview'}
            </p>
          </div>
        }
        position="right"
        width={640}
      >
        <ProgrammeDetails
          programme={selectedProgramme}
          onEdit={() => handleEdit(selectedProgramme)}
          onClose={closeDetailsDrawer}
        />
      </Drawer>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedProgramme(null);
        }}
        onConfirm={handleDelete}
        title="Delete programme"
        message={`Are you sure you want to delete "${selectedProgramme?.title || 'this programme'}"? This cannot be undone.`}
        type="danger"
        confirmText="Delete"
        loading={isDeleting}
      />

      <MoreFiltersDrawer
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={[
          {
            key: 'coordinator',
            label: 'Coordinator',
            placeholder: 'All coordinators',
            options: coordinatorOptions,
            description: 'Filter programmes by their coordinator',
          },
        ]}
        filterValues={{ coordinator: filters.coordinator ?? 'All' }}
        onFilterChange={(key, value) =>
          setFilters((prev) => ({ ...prev, page: 1, [key]: value === 'All' ? undefined : value }))
        }
        onReset={() => setFilters((prev) => ({ ...prev, page: 1, coordinator: undefined }))}
        title="Programme filters"
        subtitle="Refine your programme search with additional filters"
        activeFilterCount={activeFilterCount}
        resultCount={totalProgrammes}
        resultLabel="programmes"
      />
    </div>
  );
}
