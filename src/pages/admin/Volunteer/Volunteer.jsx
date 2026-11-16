import { useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { Drawer, ConfirmDialog, Dropdown } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { motion } from 'framer-motion';
import { Button, Input, Select, Tooltip } from 'antd';
import { Activity, CheckCircle2, Clock3, MapPinned, UserCheck, XCircle } from 'lucide-react';
import { PageIntro, StatCard, pillClass, ViewToggle } from '../components/AdminUI';
import { Toaster, toast } from 'sonner';
import { VolunteerForm } from '../../../components/forms';
import { getStatusBadge, statusOptions } from './utilsVolunteer';
import { useGetVolunteers, useDeleteVolunteer, useUpdateVolunteer } from '../../../api/volunteer';
import VolunteerDetails from './VolunteerDetails';
import EditVolunteerForm from '../../../components/forms/EditVolunteerForm';
import { exportCsv } from '../../../utils/exportCsv';
import MoreFiltersDrawer from '../components/MoreFiltersDrawer';

const VolunteerManagement = () => {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    status: undefined,
    skills: undefined,
    community: undefined,
  });
  const { data: response, isPending: volunteersLoading } = useGetVolunteers(filters);
  const rawVolunteers = Array.isArray(response?.data?.volunteers) ? response.data.volunteers : [];
  const total = response?.data?.pagination?.total;

  const { mutateAsync: deleteVolunteer, isPending: isDeleting } = useDeleteVolunteer();
  const { mutateAsync: updateVolunteer, isPending: isUpdateVolunteerLoading } = useUpdateVolunteer();

  const [showVolunteerDrawer, setShowVolunteerDrawer] = useState(false);
  const [showVolunteerDetailsDrawer, setShowVolunteerDetailsDrawer] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditDrawer, setShowEditDrawer] = useState(false);
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [viewMode, setViewMode] = useState('list')

  // const filteredVolunteers = useMemo(() => {
  //   const { page, limit, search, status } = filters;
  //   const term = search.trim().toLowerCase();
  //   return rawVolunteers.filter((v) => {
  //     const skills = Array.isArray(v?.skills) ? v.skills.join(' ') : '';
  //     const matchesSearch =
  //       !term ||
  //       v?.fullName?.toLowerCase()?.includes(term) ||
  //       v?.email?.toLowerCase()?.includes(term) ||
  //       v?.community?.toLowerCase()?.includes(term) ||
  //       v?.reason?.toLowerCase()?.includes(term) ||
  //       skills.toLowerCase().includes(term);
  //     const matchesStatus = status === undefined || v?.status === status;
  //     return matchesSearch && matchesStatus;
  //   });
  // }, [rawVolunteers, filters]);

  const totalVolunteers = total ?? rawVolunteers.length;
  const activeCount = useMemo(() => rawVolunteers.filter((v) => v?.isActive === true).length, [rawVolunteers]);
  const pendingCount = useMemo(() => rawVolunteers.filter((v) => v?.status === 'Pending').length, [rawVolunteers]);
  const communityCount = useMemo(
    () => new Set(rawVolunteers.map((v) => v?.community).filter(Boolean)).size,
    [rawVolunteers]
  );


  const skillOptions = useMemo(
    () => [...new Set(rawVolunteers.flatMap((v) => (Array.isArray(v?.skills) ? v.skills : [])).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [rawVolunteers]
  );

  const communityOptions = useMemo(
    () => [...new Set(rawVolunteers.map((v) => v?.community).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [rawVolunteers]
  );

  const openAddVolunteer = () => {
    setSelectedVolunteer(null);
    setShowVolunteerDrawer(true);
  };

  const closeVolunteerDrawer = () => {
    setShowVolunteerDrawer(false);
    setTimeout(() => setSelectedVolunteer(null), 300);
  };

  const handleVolunteerDetails = (volunteer) => {
    setSelectedVolunteer(volunteer);
    setShowVolunteerDetailsDrawer(true);
  };

  const handleCloseVolunteerDetailsDrawer = () => {
    setShowVolunteerDetailsDrawer(false);
    setTimeout(() => setSelectedVolunteer(null), 300);
  };

  const handleVolunteerEdit = (volunteer) => {
    setSelectedVolunteer(volunteer);
    setShowVolunteerDetailsDrawer(false);
    setShowEditDrawer(true);
  };

  const handleCloseEditDrawer = () => {
    setShowEditDrawer(false);
    setTimeout(() => setSelectedVolunteer(null), 300);
  };

  const handleVolunteerDelete = async () => {
    if (!selectedVolunteer?._id) return;
    try {
      const res = await deleteVolunteer(selectedVolunteer._id);
      toast.success(res?.message || 'Volunteer removed successfully!');
      setShowDeleteDialog(false);
      setSelectedVolunteer(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove volunteer.');
    }
  };

  const handleChangeStatus = async (volunteer, status) => {
    if (!volunteer?._id) return;
    try {
      const res = await updateVolunteer({ id: volunteer._id, status });
      toast.success(res?.message || `Volunteer marked as ${status.toLowerCase()}.`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update volunteer.');
    }
  };

  const VolunteerActions = ({ volunteer }) => (
    <div className="flex items-center gap-0.5">
      <Tooltip title="View details">
        <Button type="text" size="small" aria-label="View details" icon={<EyeIcon className="h-4 w-4" />} onClick={() => handleVolunteerDetails(volunteer)} />
      </Tooltip>
      <Tooltip title="Edit volunteer">
        <Button type="text" size="small" aria-label="Edit volunteer" icon={<PencilIcon className="h-4 w-4" />} onClick={() => handleVolunteerEdit(volunteer)} />
      </Tooltip>
      <Tooltip title="Delete volunteer">
        <Button
          type="text"
          size="small"
          danger
          aria-label="Delete volunteer"
          icon={<TrashIcon className="h-4 w-4" />}
          onClick={() => {
            setSelectedVolunteer(volunteer);
            setShowDeleteDialog(true);
          }}
        />
      </Tooltip>
    </div>
  );

  const tableColumns = [
    {
      accessorKey: 'fullName',
      header: 'Volunteer',
      cell: (info) => {
        const v = info.row?.original;
        return (
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-50 text-xs font-semibold text-primary-700">
              {v?.fullName?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() || '??'}
            </div>
            <div>
              <p className="m-0 font-semibold text-gray-900">{v?.fullName}</p>
              <p className="m-0 text-xs tabular-nums text-gray-500">ID: #{(v?._id ?? '').toString().slice(-6).toUpperCase()}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'email',
      header: 'Contact',
      cell: (info) => {
        const v = info.row?.original;
        return (
          <div>
            <p className="m-0 text-[13px] text-gray-700">{v?.email || '—'}</p>
            <p className="m-0 text-xs text-gray-500">{v?.phone || '—'}</p>
          </div>
        );
      },
    },
    {
      accessorKey: 'community',
      header: 'Community',
      cell: (info) => {
        const v = info.row?.original;
        return (
          <div>
            <p className="m-0 text-[13px] capitalize text-gray-700">{v?.community || '—'}</p>
            <p className="m-0 text-xs capitalize text-gray-500">Availability: {v?.availability || '—'}</p>
          </div>
        );
      },
    },
    {
      accessorKey: 'skills',
      header: 'Skills',
      cell: (info) => {
        const skills = info.row?.original?.skills;
        return (
          <div className="flex max-w-[240px] flex-wrap gap-1">
            {Array.isArray(skills) && skills.length > 0
              ? skills.slice(0, 3).map((s, i) => (
                <span key={i} className={pillClass('success')}>{s}</span>
              ))
              : <span className="text-xs text-gray-400">—</span>}
          </div>
        );
      },
    },
    {
      accessorKey: 'reason',
      header: 'Reason',
      cell: (info) => {
        const reason = info.row?.original?.reason;
        return reason
          ? <span className={`${pillClass('neutral')} capitalize`}>{reason}</span>
          : <span className="text-xs text-gray-400">—</span>;
      },
    },
    {
      accessorKey: 'experience',
      header: 'Experience',
      cell: (info) => {
        const experience = info.row?.original?.experience;
        return experience
          ? <span className={`${pillClass('neutral')} capitalize`}>{experience}</span>
          : <span className="text-xs text-gray-400">—</span>;
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Applied',
      enableSorting: true,
      cell: (info) => {
        const date = info.row?.original?.createdAt || info.getValue?.();
        return date ? new Date(date).toLocaleDateString() : '—';
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info) => {
        const v = info.row?.original;
        return (
          <Dropdown
            items={statusOptions
              .filter((option) => option.value !== v?.status)
              .map((option) => ({
                key: option.value,
                label: option.label,
                icon: option.icon,
                onClick: () => handleChangeStatus(v, option.value),
              }))}
            trigger={
              <span title="Change status" className={getStatusBadge(v?.status)}>
                {v?.status}
              </span>
            }
          />
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (info) => <VolunteerActions volunteer={info.row?.original} />,
    },
  ];

  return (
    <div className="space-y-6">
      <Toaster position='top-right' />
      <PageIntro
        title="Volunteer management"
        description="Manage BFCN volunteers and applications"
        actions={
          <Button type="primary" size="large" icon={<PlusIcon className="h-5 w-5" />} onClick={openAddVolunteer}>
            Add volunteer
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
          { label: 'Total volunteers', value: totalVolunteers, change: 'Registered', icon: UserCheck },
          { label: 'Active', value: activeCount, change: 'Currently active', icon: Activity },
          { label: 'Pending review', value: pendingCount, change: 'Applications', icon: Clock3, tone: 'accent' },
          { label: 'Communities', value: communityCount, change: 'Unique', icon: MapPinned, tone: 'accent' },
        ].map((stat, index) => (
          <StatCard key={index} label={stat.label} value={stat.value.toLocaleString()} hint={stat.change} icon={stat.icon} tone={stat.tone} />
        ))}
      </motion.div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 md:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <Input
            allowClear
            size="large"
            value={filters.search}
            onChange={(event) => setFilters({ ...filters, search: event.target.value })}
            placeholder="Search volunteers by name, email, community, or skills"
            prefix={<MagnifyingGlassIcon className="h-[18px] w-[18px] text-gray-400" />}
            className="min-w-0 flex-1"
          />
          <div className="flex flex-wrap gap-3">
            <Select
              size="large"
              value={filters.status ?? 'All'}
              onChange={(value) => setFilters({ ...filters, page: 1, status: value === 'All' ? undefined : value })}
              className="min-w-40"
              aria-label="Status"
              options={['All', 'Pending', 'Approved', 'Rejected'].map((option) => ({ value: option, label: option === 'All' ? 'All statuses' : option }))}
            />
            <Button onClick={() => setFiltersOpen(true)} size="large" icon={<FunnelIcon className="h-[18px] w-[18px]" />}>More filters</Button>
            <ViewToggle viewMode={viewMode} onChange={setViewMode} />
            <Button
              size="large"
              icon={<ArrowDownTrayIcon className="h-[18px] w-[18px]" />}
              onClick={() => {
                exportCsv('bfcn-volunteers.csv', rawVolunteers);
                toast.success('Volunteers exported as CSV');
              }}
            >
              Export
            </Button>
          </div>
        </div>
      </div>

      {viewMode === 'list' ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <SimpleTable
            data={rawVolunteers}
            columns={tableColumns}
            loading={volunteersLoading}
            pageSize={filters.limit}
            emptyTitle="No volunteers found"
            emptyDescription="Try adjusting your search or status filter."
            keyField="_id"
          />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {rawVolunteers.length === 0 && !volunteersLoading && (
            <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-12 text-center">
              <p className="m-0 font-semibold text-gray-900">No volunteers found</p>
              <p className="m-0 mt-1 text-sm text-gray-500">Try adjusting your search or status filter.</p>
            </div>
          )}
          {rawVolunteers.map((v) => (
            <article key={v._id} className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-5 transition-transform hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary-50 text-sm font-bold text-primary-700">
                  {v?.fullName?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() || '??'}
                </div>
                <div className="min-w-0">
                  <p className="m-0 truncate font-semibold text-gray-900">{v?.fullName}</p>
                  <p className="m-0 text-xs text-gray-500">ID: #{(v?._id ?? '').toString().slice(-6).toUpperCase()}</p>
                </div>
              </div>
              <div className="space-y-1 text-xs text-gray-600">
                {v?.email && <p className="m-0 truncate">{v.email}</p>}
                {v?.phone && <p className="m-0">{v.phone}</p>}
                {v?.community && <p className="m-0 capitalize text-gray-400">Community: {v.community}</p>}
                {v?.availability && <p className="m-0 capitalize text-gray-400">Availability: {v.availability}</p>}
              </div>
              {Array.isArray(v?.skills) && v.skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {v.skills.slice(0, 3).map((s, i) => <span key={i} className={pillClass('success')}>{s}</span>)}
                </div>
              )}
              <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4 mt-4">
                <span className={getStatusBadge(v?.status)}>{v?.status}</span>
                <div className="flex items-center gap-0.5">
                  <Tooltip title="View details"><Button type="text" size="small" icon={<EyeIcon className="h-4 w-4" />} onClick={() => handleVolunteerDetails(v)} /></Tooltip>
                  <Tooltip title="Edit volunteer"><Button type="text" size="small" icon={<PencilIcon className="h-4 w-4" />} onClick={() => handleVolunteerEdit(v)} /></Tooltip>
                  <Tooltip title="Delete volunteer"><Button type="text" size="small" danger icon={<TrashIcon className="h-4 w-4" />} onClick={() => { setSelectedVolunteer(v); setShowDeleteDialog(true); }} /></Tooltip>
                </div>
              </div>
            </article>
          ))}
        </motion.div>
      )}

      <Drawer
        isOpen={showVolunteerDrawer}
        onClose={closeVolunteerDrawer}
        destroyOnClose
        title={<h2 className="m-0 font-serif text-xl text-gray-900">Volunteer registration</h2>}
        position="right"
        width={600}
      >
        <VolunteerForm
          volunteer={selectedVolunteer}
          onClose={closeVolunteerDrawer}
          onSubmitted={closeVolunteerDrawer}
        />
      </Drawer>

      <Drawer
        isOpen={showVolunteerDetailsDrawer}
        onClose={handleCloseVolunteerDetailsDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">
              Volunteer details
            </h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Full profile for {selectedVolunteer?.fullName || 'this volunteer'}
            </p>
          </div>
        }
        position="right"
        width={600}
      >
        <VolunteerDetails
          volunteer={selectedVolunteer}
          onEdit={() => handleVolunteerEdit(selectedVolunteer)}
          onClose={handleCloseVolunteerDetailsDrawer}
        />
      </Drawer>

      <Drawer
        isOpen={showEditDrawer}
        onClose={handleCloseEditDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">
              Edit volunteer
            </h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Update volunteer details in the directory
            </p>
          </div>
        }
        position="right"
        width={600}
      >
        <EditVolunteerForm
          volunteer={selectedVolunteer}
          onClose={handleCloseEditDrawer}
          onSubmitted={handleCloseEditDrawer}
        />
      </Drawer>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedVolunteer(null);
        }}
        onConfirm={handleVolunteerDelete}
        title="Remove volunteer"
        message={`Are you sure you want to remove ${selectedVolunteer?.fullName}? This action cannot be undone.`}
        type="danger"
        confirmText="Remove"
        loading={isDeleting}
      />

      <MoreFiltersDrawer
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={[
          {
            key: 'skills',
            label: 'Skills',
            placeholder: 'All skills',
            options: skillOptions,
            description: 'Filter by volunteer skills',
          },
          {
            key: 'community',
            label: 'Community',
            placeholder: 'All communities',
            options: communityOptions,
            description: 'Filter by volunteer community',
          },
        ]}
        filterValues={{
          skills: filters.skills ?? 'All',
          community: filters.community ?? 'All',
        }}
        onFilterChange={(key, value) => {
          setFilters((prev) => ({
            ...prev,
            page: 1,
            [key]: value === 'All' ? undefined : value,
          }));
        }}
        onReset={() => {
          setFilters((prev) => ({
            ...prev,
            page: 1,
            skills: undefined,
            community: undefined,
          }));
        }}
        title="Volunteer Filters"
        subtitle="Refine your volunteer search with these filters"
        activeFilterCount={[
          filters.skills !== undefined,
          filters.community !== undefined,
        ].filter(Boolean).length}
        resultCount={rawVolunteers.length}
        resultLabel="volunteers"
      />
    </div>
  );
};

export default VolunteerManagement;
