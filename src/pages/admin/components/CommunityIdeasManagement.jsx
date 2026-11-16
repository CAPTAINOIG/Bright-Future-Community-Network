import { useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { Drawer, ConfirmDialog, Dropdown } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { motion } from 'framer-motion';
import { Button, Input, Select, Tooltip } from 'antd';
import { Toaster, toast } from 'sonner';
import {
  Lightbulb,
  Clock3,
  BadgeCheck,
  Users as UsersIcon,
  MapPin,
  Target,
  DollarSign,
} from 'lucide-react';
import { PageIntro, StatCard, pillClass, SectionLabel, DetailItem } from '../components/AdminUI';
import { CommunityIdeaForm } from '../../../components/forms';
import {
  useGetCommunityIdeas,
  useUpdateCommunityIdea,
  useDeleteCommunityIdea,
} from '../../../api/communityIdea';
import { exportCsv } from '../../../utils/exportCsv';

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

export default function CommunityIdeasManagement() {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    feasibilityStatus: undefined,
    priority: undefined,
    category: undefined,
  });

  const { data: response, isPending: ideasLoading } = useGetCommunityIdeas(filters);
  const rawIdeas = Array.isArray(response?.data?.communityIdeas) ? response.data.communityIdeas : [];
  const pagination = response?.data?.pagination;

  const { mutateAsync: updateCommunityIdea } = useUpdateCommunityIdea();
  const { mutateAsync: deleteCommunityIdea, isPending: isDeleting } = useDeleteCommunityIdea();

  const [showIdeaDrawer, setShowIdeaDrawer] = useState(false);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState(null);

  const totalIdeas = pagination?.total ?? rawIdeas.length;
  const underReviewCount = useMemo(
    () => rawIdeas.filter((i) => i?.feasibilityStatus === 'Under Review').length,
    [rawIdeas]
  );
  const approvedCount = useMemo(
    () => rawIdeas.filter((i) => i?.feasibilityStatus === 'Approved').length,
    [rawIdeas]
  );
  const communityCount = useMemo(
    () => new Set(rawIdeas.map((i) => i?.community).filter(Boolean)).size,
    [rawIdeas]
  );

  const openAddIdea = () => {
    setSelectedIdea(null);
    setShowIdeaDrawer(true);
  };

  const handleEdit = (idea) => {
    setSelectedIdea(idea);
    setShowDetailsDrawer(false);
    setShowIdeaDrawer(true);
  };

  const closeIdeaDrawer = () => {
    setShowIdeaDrawer(false);
    setTimeout(() => setSelectedIdea(null), 300);
  };

  const handleFormSubmitted = () => {
    closeIdeaDrawer();
  };

  const handleViewDetails = (idea) => {
    setSelectedIdea(idea);
    setShowDetailsDrawer(true);
  };

  const closeDetailsDrawer = () => {
    setShowDetailsDrawer(false);
    setTimeout(() => setSelectedIdea(null), 300);
  };

  const handleChangeStatus = async (idea, feasibilityStatus) => {
    if (!idea?._id) return;
    try {
      await updateCommunityIdea({ id: idea._id, feasibilityStatus });
      toast.success(`Idea marked as ${feasibilityStatus.toLowerCase()}.`);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update idea.');
    }
  };

  const handleDelete = async () => {
    if (!selectedIdea?._id) return;
    try {
      const res = await deleteCommunityIdea(selectedIdea._id);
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
          aria-label="View details"
          icon={<EyeIcon className="h-4 w-4" />}
          onClick={() => handleViewDetails(idea)}
        />
      </Tooltip>
      <Tooltip title="Edit idea">
        <Button
          type="text"
          size="small"
          aria-label="Edit idea"
          icon={<PencilIcon className="h-4 w-4" />}
          onClick={() => handleEdit(idea)}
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

  const tableColumns = [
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
            <p className="m-0 text-xs capitalize text-gray-500">{idea?.community || '—'}</p>
          </div>
        );
      },
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: (info) => {
        const category = info.row?.original?.category;
        return category ? (
          <span className={pillClass('neutral')}>{category}</span>
        ) : (
          <span className="text-xs text-gray-400">—</span>
        );
      },
    },
    {
      accessorKey: 'priority',
      header: 'Priority',
      cell: (info) => {
        const priority = info.row?.original?.priority;
        return priority ? (
          <span className={pillClass(priorityTone[priority] || 'neutral')}>{priority}</span>
        ) : (
          <span className="text-xs text-gray-400">—</span>
        );
      },
    },
    {
      accessorKey: 'estimatedBudget',
      header: 'Budget',
      cell: (info) => (
        <span className="text-[13px] tabular-nums text-gray-700">
          {formatCurrency(info.row?.original?.estimatedBudget)}
        </span>
      ),
    },
    {
      accessorKey: 'feasibilityStatus',
      header: 'Feasibility',
      cell: (info) => {
        const idea = info.row?.original;
        return (
          <Dropdown
            items={feasibilityOptions
              .filter((option) => option !== idea?.feasibilityStatus)
              .map((option) => ({
                key: option,
                label: option,
                onClick: () => handleChangeStatus(idea, option),
              }))}
            trigger={
              <span title="Change feasibility status" className={pillClass(feasibilityTone[idea?.feasibilityStatus] || 'neutral')}>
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
      cell: (info) => {
        const date = info.row?.original?.createdAt;
        return date ? new Date(date).toLocaleDateString() : '—';
      },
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
          <Button type="primary" size="large" icon={<PlusIcon className="h-5 w-5" />} onClick={openAddIdea}>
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
          { label: 'Total ideas', value: totalIdeas, change: 'Submitted', icon: Lightbulb },
          { label: 'Under review', value: underReviewCount, change: 'On this page', icon: Clock3, tone: 'accent' },
          { label: 'Approved', value: approvedCount, change: 'On this page', icon: BadgeCheck },
          { label: 'Communities', value: communityCount, change: 'Unique on this page', icon: MapPin, tone: 'accent' },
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
            placeholder="Search ideas by title, submitter, or community..."
            prefix={<MagnifyingGlassIcon className="h-[18px] w-[18px] text-gray-400" />}
            className="min-w-0 flex-1"
          />
          <div className="flex flex-wrap gap-3">
            <Select
              size="large"
              value={filters.feasibilityStatus ?? 'All'}
              onChange={(value) => setFilters({ ...filters, page: 1, feasibilityStatus: value === 'All' ? undefined : value })}
              className="min-w-44"
              aria-label="Feasibility status"
              options={['All', ...feasibilityOptions].map((option) => ({ value: option, label: option === 'All' ? 'All statuses' : option }))}
            />
            <Select
              size="large"
              value={filters.priority ?? 'All'}
              onChange={(value) => setFilters({ ...filters, page: 1, priority: value === 'All' ? undefined : value })}
              className="min-w-40"
              aria-label="Priority"
              options={['All', ...priorityOptions].map((option) => ({ value: option, label: option === 'All' ? 'All priorities' : option }))}
            />
            <Select
              size="large"
              value={filters.category ?? 'All'}
              onChange={(value) => setFilters({ ...filters, page: 1, category: value === 'All' ? undefined : value })}
              className="min-w-44"
              aria-label="Category"
              options={['All', ...categoryOptions].map((option) => ({ value: option, label: option === 'All' ? 'All categories' : option }))}
            />
            <Button
              size="large"
              icon={<ArrowDownTrayIcon className="h-[18px] w-[18px]" />}
              onClick={() => {
                exportCsv('bfcn-community-ideas.csv', rawIdeas);
                toast.success('Community ideas exported as CSV');
              }}
            >
              Export
            </Button>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <SimpleTable
          data={rawIdeas}
          columns={tableColumns}
          loading={ideasLoading}
          pageSize={filters.limit}
          pagination={pagination}
          onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
          emptyTitle="No community ideas found"
          emptyDescription="Try adjusting your search or filter criteria."
          keyField="_id"
        />
      </motion.div>

      <Drawer
        isOpen={showIdeaDrawer}
        onClose={closeIdeaDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">
              {selectedIdea ? 'Edit community idea' : 'Submit a community idea'}
            </h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              {selectedIdea
                ? 'Update the details of this community idea'
                : 'Capture a new idea from the community for review'}
            </p>
          </div>
        }
        position="right"
        width={640}
      >
        <CommunityIdeaForm
          key={selectedIdea?._id ?? 'new'}
          idea={selectedIdea}
          onClose={closeIdeaDrawer}
          onSubmitted={handleFormSubmitted}
        />
      </Drawer>

      <Drawer
        isOpen={showDetailsDrawer}
        onClose={closeDetailsDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Idea details</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Full submission from {selectedIdea?.name || 'this community member'}
            </p>
          </div>
        }
        position="right"
        width={640}
      >
        {selectedIdea && (
          <div className="space-y-6">
            <div className="rounded-[20px] border border-gray-200 bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className={pillClass(feasibilityTone[selectedIdea.feasibilityStatus] || 'neutral')}>
                  {selectedIdea.feasibilityStatus || 'Pending'}
                </span>
                {selectedIdea.priority && (
                  <span className={pillClass(priorityTone[selectedIdea.priority] || 'neutral')}>
                    {selectedIdea.priority} priority
                  </span>
                )}
                {selectedIdea.category && (
                  <span className={pillClass('neutral')}>{selectedIdea.category}</span>
                )}
              </div>
              <h3 className="m-0 font-serif text-xl leading-snug text-gray-900">
                {selectedIdea.title || 'Untitled idea'}
              </h3>
            </div>

            <section className="space-y-4">
              <SectionLabel>Submitter</SectionLabel>
              <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailItem label="Name" value={selectedIdea.name} icon={UsersIcon} />
                <DetailItem label="Community" value={selectedIdea.community} icon={MapPin} />
                <DetailItem label="Beneficiaries" value={selectedIdea.beneficiary} icon={UsersIcon} />
                <DetailItem label="Estimated budget" value={formatCurrency(selectedIdea.estimatedBudget)} icon={DollarSign} />
              </dl>
            </section>

            <section className="space-y-3">
              <SectionLabel>Challenge / Problem</SectionLabel>
              <p className="m-0 whitespace-pre-line text-[15px] leading-relaxed text-gray-700">
                {selectedIdea.challenge || '—'}
              </p>
            </section>

            <section className="space-y-3">
              <SectionLabel>Proposed solution</SectionLabel>
              <p className="m-0 whitespace-pre-line text-[15px] leading-relaxed text-gray-700">
                {selectedIdea.solution || '—'}
              </p>
            </section>

            <section className="space-y-4">
              <SectionLabel>Meta</SectionLabel>
              <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailItem label="Submitted" value={formatDate(selectedIdea.createdAt)} icon={Clock3} />
                <DetailItem label="Last updated" value={formatDate(selectedIdea.updatedAt)} icon={Clock3} />
              </dl>
            </section>

            <div className="flex flex-col items-stretch gap-3 border-t border-gray-200 pt-5 sm:flex-row">
              <Button className="flex-1" size="large" icon={<Target className="h-4 w-4" />} onClick={() => handleEdit(selectedIdea)}>
                Edit idea
              </Button>
              <Button
                className="flex-1"
                size="large"
                danger
                icon={<TrashIcon className="h-4 w-4" />}
                onClick={() => {
                  setShowDetailsDrawer(false);
                  setShowDeleteDialog(true);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        )}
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
    </div>
  );
}
