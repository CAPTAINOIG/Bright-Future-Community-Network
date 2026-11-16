import { useMemo, useState } from 'react';
import {
  ArrowDownTrayIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { Button, Input, Select, Tooltip } from 'antd';
import { Toaster, toast } from 'sonner';
import { BadgeCheck, Clock3, Lightbulb, MapPin } from 'lucide-react';
import { Drawer, ConfirmDialog, Dropdown } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { PageIntro, pillClass, StatCard, ViewToggle } from '../components/AdminUI';
import { MoreFiltersDrawer } from '../components/MoreFiltersDrawer';
import {
  useDeleteCommunityIdea,
  useGetCommunityIdeas,
  useUpdateCommunityIdea,
} from '../../../api/communityIdea';
import { exportCsv } from '../../../utils/exportCsv';
import CommunityIdeaDetails from './CommunityIdeaDetails';
import CommunityIdeaForm from './CommunityIdeaForm';
import EditCommunityIdeaForm from './EditCommunityIdeaForm';

const categoryOptions = [
  'Health',
  'Education',
  'Infrastructure',
  'Agriculture',
  'Economic Development',
];
const priorityOptions = ['High', 'Medium', 'Low'];
const feasibilityOptions = ['Pending', 'Under Review', 'Approved', 'Rejected'];
const priorityTone = { High: 'danger', Medium: 'warning', Low: 'neutral' };
const feasibilityTone = {
  Approved: 'success',
  'Under Review': 'warning',
  Pending: 'warning',
  Rejected: 'danger',
};

const CommunityIdeas = () => {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    feasibilityStatus: undefined,
    priority: undefined,
    category: undefined,
    communityFilter: undefined,
  });

  const { data: response, isPending } = useGetCommunityIdeas(filters);
  const ideas = Array.isArray(response?.data?.communityIdeas)
    ? response.data.communityIdeas
    : [];
  const pagination = response?.data?.pagination;

  const { mutateAsync: updateIdea } = useUpdateCommunityIdea();
  const { mutateAsync: deleteIdea, isPending: isDeleting } = useDeleteCommunityIdea();

  const [showCreateDrawer, setShowCreateDrawer] = useState(false);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [showEditDrawer, setShowEditDrawer] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const totalIdeas = pagination?.total ?? ideas.length;
  const underReviewCount = useMemo(
    () => ideas.filter((idea) => idea?.feasibilityStatus === 'Under Review').length,
    [ideas]
  );
  const approvedCount = useMemo(
    () => ideas.filter((idea) => idea?.feasibilityStatus === 'Approved').length,
    [ideas]
  );
  const communityCount = useMemo(
    () => new Set(ideas.map((idea) => idea?.community).filter(Boolean)).size,
    [ideas]
  );

  const closeCreateDrawer = () => setShowCreateDrawer(false);
  const closeDetailsDrawer = () => setShowDetailsDrawer(false);
  const closeEditDrawer = () => {
    setShowEditDrawer(false);
    setTimeout(() => setSelectedIdea(null), 300);
  };

  const openDetails = (idea) => {
    setSelectedIdea(idea);
    setShowDetailsDrawer(true);
  };

  const openEdit = (idea) => {
    setSelectedIdea(idea);
    setShowDetailsDrawer(false);
    setShowEditDrawer(true);
  };

  const handleChangeStatus = async (idea, feasibilityStatus) => {
    if (!idea?._id) return;
    try {
      await updateIdea({ id: idea._id, feasibilityStatus });
      toast.success(`Idea marked as ${feasibilityStatus.toLowerCase()}.`);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update idea.');
    }
  };

  const handleDelete = async () => {
    if (!selectedIdea?._id) return;
    try {
      const res = await deleteIdea(selectedIdea._id);
      toast.success(res?.message || 'Community idea deleted successfully!');
      setShowDeleteDialog(false);
      setSelectedIdea(null);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to delete community idea.');
    }
  };

  const IdeaActions = ({ idea }) => (
    <div className="flex items-center gap-0.5">
      <Tooltip title="View details">
        <Button
          type="text"
          size="small"
          aria-label="View idea details"
          icon={<EyeIcon className="h-4 w-4" />}
          onClick={() => openDetails(idea)}
        />
      </Tooltip>
      <Tooltip title="Edit idea">
        <Button
          type="text"
          size="small"
          aria-label="Edit idea"
          icon={<PencilIcon className="h-4 w-4" />}
          onClick={() => openEdit(idea)}
        />
      </Tooltip>
      <Tooltip title="Delete idea">
        <Button
          type="text"
          size="small"
          danger
          aria-label="Delete idea"
          icon={<TrashIcon className="h-4 w-4" />}
          onClick={() => {
            setSelectedIdea(idea);
            setShowDeleteDialog(true);
          }}
        />
      </Tooltip>
    </div>
  );

  const columns = [
    {
      accessorKey: 'title',
      header: 'Idea',
      cell: (info) => {
        const idea = info.row?.original;
        return (
          <div>
            <p className="m-0 font-semibold text-gray-900">
              {idea?.title || idea?.challenge?.slice(0, 48) || 'Untitled idea'}
            </p>
            <p className="m-0 mt-1 line-clamp-2 max-w-[320px] text-xs text-gray-500">
              {idea?.challenge || '—'}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: 'name',
      header: 'Submitted by',
      cell: (info) => {
        const idea = info.row?.original;
        return (
          <div>
            <p className="m-0 text-[13px] text-gray-700">{idea?.name || '—'}</p>
            <p className="m-0 text-xs text-gray-500">{idea?.community || '—'}</p>
          </div>
        );
      },
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: (info) => {
        const category = info.row?.original?.category;
        return category ? <span className={pillClass('neutral')}>{category}</span> : '—';
      },
    },
    {
      accessorKey: 'priority',
      header: 'Priority',
      cell: (info) => {
        const priority = info.row?.original?.priority;
        return priority ? (
          <span className={pillClass(priorityTone[priority] || 'neutral')}>{priority}</span>
        ) : '—';
      },
    },
    {
      accessorKey: 'estimatedBudget',
      header: 'Budget',
      cell: (info) => {
        const budget = info.row?.original?.estimatedBudget;
        return budget === undefined || budget === null || budget === ''
          ? '—'
          : new Intl.NumberFormat('en-NG', {
              style: 'currency',
              currency: 'NGN',
              maximumFractionDigits: 0,
            }).format(Number(budget));
      },
    },
    {
      accessorKey: 'feasibilityStatus',
      header: 'Feasibility',
      cell: (info) => {
        const idea = info.row?.original;
        return (
          <Dropdown
            items={feasibilityOptions
              .filter((status) => status !== idea?.feasibilityStatus)
              .map((status) => ({
                key: status,
                label: status,
                onClick: () => handleChangeStatus(idea, status),
              }))}
            trigger={
              <span className={pillClass(feasibilityTone[idea?.feasibilityStatus] || 'neutral')}>
                {idea?.feasibilityStatus || 'Pending'}
              </span>
            }
          />
        );
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Submitted',
      enableSorting: true,
      cell: (info) => info.row?.original?.createdAt
        ? new Date(info.row.original.createdAt).toLocaleDateString()
        : '—',
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (info) => <IdeaActions idea={info.row?.original} />,
    },
  ];

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      <PageIntro
        title="Community ideas management"
        description="Review and manage community-submitted project ideas"
        actions={
          <Button
            type="primary"
            size="large"
            icon={<PlusIcon className="h-5 w-5" />}
            onClick={() => setShowCreateDrawer(true)}
          >
            New idea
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
          { label: 'Total ideas', value: totalIdeas, hint: 'Submitted', icon: Lightbulb },
          { label: 'Under review', value: underReviewCount, hint: 'On this page', icon: Clock3, tone: 'accent' },
          { label: 'Approved', value: approvedCount, hint: 'On this page', icon: BadgeCheck },
          { label: 'Communities', value: communityCount, hint: 'Unique on this page', icon: MapPin, tone: 'accent' },
        ].map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value.toLocaleString()}
            hint={stat.hint}
            icon={stat.icon}
            tone={stat.tone}
          />
        ))}
      </motion.div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 md:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <Input
            allowClear
            size="large"
            value={filters.search}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, page: 1, search: event.target.value }))
            }
            placeholder="Search ideas by title, submitter, or community..."
            prefix={<MagnifyingGlassIcon className="h-[18px] w-[18px] text-gray-400" />}
            className="min-w-0 flex-1"
          />
          <div className="flex flex-wrap gap-3">
            <Select
              size="large"
              value={filters.feasibilityStatus ?? 'All'}
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  page: 1,
                  feasibilityStatus: value === 'All' ? undefined : value,
                }))
              }
              className="min-w-44"
              aria-label="Feasibility status"
              options={['All', ...feasibilityOptions].map((value) => ({
                value,
                label: value === 'All' ? 'All statuses' : value,
              }))}
            />
            <Select
              size="large"
              value={filters.priority ?? 'All'}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, page: 1, priority: value === 'All' ? undefined : value }))
              }
              className="min-w-40"
              aria-label="Priority"
              options={['All', ...priorityOptions].map((value) => ({
                value,
                label: value === 'All' ? 'All priorities' : value,
              }))}
            />
            <Select
              size="large"
              value={filters.category ?? 'All'}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, page: 1, category: value === 'All' ? undefined : value }))
              }
              className="min-w-44"
              aria-label="Category"
              options={['All', ...categoryOptions].map((value) => ({
                value,
                label: value === 'All' ? 'All categories' : value,
              }))}
            />
            <Button
              size="large"
              icon={<FunnelIcon className="h-[18px] w-[18px]" />}
              onClick={() => setFiltersOpen(true)}
            >
              More filters
            </Button>
            <ViewToggle viewMode={viewMode} onChange={setViewMode} />
            <Button
              size="large"
              icon={<ArrowDownTrayIcon className="h-[18px] w-[18px]" />}
              onClick={() => {
                const exported = exportCsv('bfcn-community-ideas.csv', ideas);
                if (exported) toast.success('Community ideas exported as CSV');
                else toast.info('There are no community ideas to export.');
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
            data={ideas}
            columns={columns}
            loading={isPending}
            pageSize={filters.limit}
            pagination={pagination}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            emptyTitle="No community ideas found"
            emptyDescription="Try adjusting your search or filter criteria."
            keyField="_id"
          />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {ideas.length === 0 && !isPending && (
            <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-12 text-center">
              <p className="m-0 font-semibold text-gray-900">No community ideas found</p>
              <p className="m-0 mt-1 text-sm text-gray-500">Try adjusting your search or filter criteria.</p>
            </div>
          )}
          {ideas.map((idea) => (
            <article key={idea._id} className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-5 transition-transform hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm">
              <div className="mb-3 flex flex-wrap gap-1.5">
                <span className={pillClass(feasibilityTone[idea?.feasibilityStatus] || 'neutral')}>{idea?.feasibilityStatus || 'Pending'}</span>
                {idea?.priority && <span className={pillClass(priorityTone[idea.priority] || 'neutral')}>{idea.priority}</span>}
                {idea?.category && <span className={pillClass('neutral')}>{idea.category}</span>}
              </div>
              <h3 className="m-0 text-[15px] font-semibold leading-snug text-gray-900 line-clamp-2">
                {idea?.title || idea?.challenge?.slice(0, 48) || 'Untitled idea'}
              </h3>
              <p className="m-0 mt-2 line-clamp-2 text-xs text-gray-500">{idea?.challenge || '—'}</p>
              <div className="mt-3 space-y-1 text-xs text-gray-500">
                {idea?.name && <p className="m-0">By: {idea.name}</p>}
                {idea?.community && <p className="m-0 text-gray-400">Community: {idea.community}</p>}
                {idea?.estimatedBudget !== undefined && idea?.estimatedBudget !== '' && (
                  <p className="m-0">Budget: {new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(idea.estimatedBudget))}</p>
                )}
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4 mt-4">
                <span className="text-xs text-gray-400">{idea?.createdAt ? new Date(idea.createdAt).toLocaleDateString() : '—'}</span>
                <div className="flex items-center gap-0.5">
                  <Tooltip title="View details"><Button type="text" size="small" icon={<EyeIcon className="h-4 w-4" />} onClick={() => openDetails(idea)} /></Tooltip>
                  <Tooltip title="Edit idea"><Button type="text" size="small" icon={<PencilIcon className="h-4 w-4" />} onClick={() => openEdit(idea)} /></Tooltip>
                  <Tooltip title="Delete idea"><Button type="text" size="small" danger icon={<TrashIcon className="h-4 w-4" />} onClick={() => { setSelectedIdea(idea); setShowDeleteDialog(true); }} /></Tooltip>
                </div>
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
            <h2 className="m-0 font-serif text-xl text-gray-900">Submit a community idea</h2>
            <p className="mt-1 mb-0 text-[13px] text-gray-500">Capture a new idea for review</p>
          </div>
        }
        position="right"
        width={640}
      >
        <CommunityIdeaForm onClose={closeCreateDrawer} />
      </Drawer>

      <Drawer
        isOpen={showDetailsDrawer}
        onClose={closeDetailsDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Community idea details</h2>
            <p className="mt-1 mb-0 text-[13px] text-gray-500">
              Full submission from {selectedIdea?.name || 'this community member'}
            </p>
          </div>
        }
        position="right"
        width={600}
      >
        <CommunityIdeaDetails
          idea={selectedIdea}
          onEdit={() => openEdit(selectedIdea)}
          onClose={closeDetailsDrawer}
        />
      </Drawer>

      <Drawer
        isOpen={showEditDrawer}
        onClose={closeEditDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Edit community idea</h2>
            <p className="mt-1 mb-0 text-[13px] text-gray-500">
              Update the details of this community idea
            </p>
          </div>
        }
        position="right"
        width={640}
      >
        <EditCommunityIdeaForm
          key={selectedIdea?._id || 'edit'}
          idea={selectedIdea}
          onClose={closeEditDrawer}
        />
      </Drawer>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedIdea(null);
        }}
        onConfirm={handleDelete}
        title="Delete community idea"
        message={`Are you sure you want to delete "${selectedIdea?.title || 'this idea'}"? This action cannot be undone.`}
        type="danger"
        confirmText="Delete"
        loading={isDeleting}
      />

      <MoreFiltersDrawer
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={[
          {
            key: 'communityFilter',
            label: 'Community',
            placeholder: 'All communities',
            options: [...new Set(ideas.map((idea) => idea?.community).filter(Boolean))].sort(),
            description: 'Filter ideas by community',
          },
        ]}
        filterValues={{ communityFilter: filters.communityFilter ?? 'All' }}
        onFilterChange={(key, value) =>
          setFilters((prev) => ({ ...prev, page: 1, [key]: value === 'All' ? undefined : value }))
        }
        onReset={() => setFilters((prev) => ({ ...prev, page: 1, communityFilter: undefined }))}
        title="Community Idea Filters"
        subtitle="Refine your search with additional filters"
        activeFilterCount={[filters.communityFilter !== undefined].filter(Boolean).length}
        resultCount={ideas.length}
        resultLabel="ideas"
      />
    </div>
  );
};

export default CommunityIdeas;