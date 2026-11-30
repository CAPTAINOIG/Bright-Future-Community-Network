import { useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  ArrowPathIcon,
  EyeIcon,
  PencilIcon,
  PhotoIcon,
  TrashIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { Toaster } from 'sonner';
import { Drawer, ConfirmDialog, toast } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { motion } from 'framer-motion';
import { Button, Input, Progress, Select, Tooltip } from 'antd';
import {
  Activity as ActivityIcon,
  FolderKanban as FolderKanbanIcon,
  HeartHandshake as HeartHandshakeIcon,
  Wallet as WalletIcon,
} from 'lucide-react';
import { PageIntro, StatCard, pillClass, ViewToggle } from '../components/AdminUI';
import { MoreFiltersDrawer } from '../components/MoreFiltersDrawer';
import ProjectForm from '../../../components/forms/ProjectForm';
import { EditProjectForm } from '../../../components/forms';
import ProjectDetails from './ProjectDetails';
import { useDeleteProject, useGetProject } from '../../../api/project';
import { exportCsv } from '../../../utils/exportCsv';
import { CATEGORY_OPTIONS, STATUS_OPTIONS, formatDate, getStatusBadge, getProjectImages } from './utilsProjects';

const PROJECT_LIMIT = 10;

const ProjectManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreateDrawer, setShowCreateDrawer] = useState(false);
  const [showEditDrawer, setShowEditDrawer] = useState(false);
  const [showViewDrawer, setShowViewDrawer] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [moreFilters, setMoreFilters] = useState({ lead: undefined });

  const { data: response, isPending, isError, isFetching, refetch } = useGetProject({
    params: { page: 1, limit: PROJECT_LIMIT },
  });
  const { mutateAsync: deleteProject, isPending: isDeleting } = useDeleteProject();

  const projects = useMemo(() => response?.data?.projects ?? [], [response]);
  const pagination = response?.data?.pagination;

  const leadOptions = useMemo(
    () => [...new Set(projects.map((p) => p.projectLead).filter(Boolean))].sort(),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesSearch =
        !term ||
        p.title?.toLowerCase().includes(term) ||
        p.category?.toLowerCase().includes(term) ||
        p.projectLead?.toLowerCase().includes(term);
      const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesLead = !moreFilters.lead || p.projectLead === moreFilters.lead;
      return matchesSearch && matchesCategory && matchesStatus && matchesLead;
    });
  }, [projects, searchTerm, categoryFilter, statusFilter, moreFilters]);

  const stats = useMemo(
    () => ({
      total: pagination?.total ?? projects.length,
      active: projects.filter((p) => p.status === 'Active' || p.status === 'Ongoing').length,
      budget: projects.reduce((sum, p) => sum + (Number(p.budget) || 0), 0),
      beneficiaries: projects.reduce((sum, p) => sum + (Number(p.targetBeneficiaries) || 0), 0),
    }),
    [projects, pagination],
  );

  const activeFilterCount = [moreFilters.lead !== undefined].filter(Boolean).length;

  const openCreateProject = () => {
    setSelectedProject(null);
    setShowCreateDrawer(true);
  };

  const handleView = (project) => {
    setSelectedProject(project);
    setShowViewDrawer(true);
  };

  const handleEdit = (project) => {
    setSelectedProject(project);
    setShowViewDrawer(false);
    setShowEditDrawer(true);
  };

  const closeDrawers = () => {
    setShowCreateDrawer(false);
    setShowEditDrawer(false);
    setShowViewDrawer(false);
    setTimeout(() => setSelectedProject(null), 300);
  };

  const confirmDelete = (project) => {
    setSelectedProject(project);
    setShowDeleteDialog(true);
  };

  const handleDelete = async () => {
    if (!selectedProject?._id) return;
    try {
      const res = await deleteProject(selectedProject._id);
      toast.success(res?.message || 'Project deleted successfully!');
      setShowDeleteDialog(false);
      setSelectedProject(null);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to delete project.');
    }
  };

  const handleExport = () => {
    const rows = filteredProjects.map((p) => ({
      Title: p.title,
      Category: p.category,
      Lead: p.projectLead,
      Status: p.status,
      Progress: `${p.progress ?? 0}%`,
      Budget: p.budget,
      'Target beneficiaries': p.targetBeneficiaries,
      'Start date': formatDate(p.startDate),
      'End date': formatDate(p.endDate),
    }));
    if (rows.length === 0) {
      toast.error('There are no projects to export.');
      return;
    }
    exportCsv('bfcn-projects.csv', rows);
    toast.success('Projects exported as CSV');
  };

  const projectActions = (project) => [
    { label: 'View details', icon: EyeIcon, onClick: () => handleView(project) },
    { label: 'Edit project', icon: PencilIcon, onClick: () => handleEdit(project) },
    { label: 'Delete project', icon: TrashIcon, onClick: () => confirmDelete(project) },
  ];

  const ActionMenu = ({ project }) => (
    <div className="flex items-center gap-0.5">
      {projectActions(project).map((action, idx) => (
        <Tooltip key={idx} title={action.label}>
          <Button
            type="text"
            size="small"
            danger={action.label.startsWith('Delete')}
            aria-label={action.label}
            icon={<action.icon className="h-4 w-4" />}
            onClick={action.onClick}
          />
        </Tooltip>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      <PageIntro
        title="Project management"
        description="Oversee BFCN community projects and track progress"
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Button size="large" icon={<ArrowPathIcon className="h-[18px] w-[18px]" />} loading={isFetching} onClick={() => refetch()}>
              Refresh
            </Button>
            <Button type="primary" size="large" icon={<PlusIcon className="h-5 w-5" />} onClick={openCreateProject}>
              New project
            </Button>
          </div>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[
          { label: 'Total projects', value: stats.total, change: 'Tracked', icon: FolderKanbanIcon },
          { label: 'Active projects', value: stats.active, change: 'In progress', icon: ActivityIcon },
          { label: 'Total budget', value: `₦${(stats.budget / 1e6).toFixed(1)}M`, change: 'Committed funding', icon: WalletIcon, tone: 'accent' },
          { label: 'Target beneficiaries', value: stats.beneficiaries.toLocaleString(), change: 'People to impact', icon: HeartHandshakeIcon, tone: 'accent' },
        ].map((stat, index) => (
          <StatCard key={index} label={stat.label} value={stat.value.toLocaleString?.() ?? stat.value} hint={stat.change} icon={stat.icon} tone={stat.tone} />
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
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search projects by title, lead, or category..."
            prefix={<MagnifyingGlassIcon className="h-[18px] w-[18px] text-gray-400" />}
            className="min-w-0 flex-1"
          />
          <div className="flex flex-wrap gap-3 items-center">
            <Select
              size="large"
              value={categoryFilter}
              onChange={setCategoryFilter}
              className="min-w-44"
              aria-label="Categories"
              options={['All', ...CATEGORY_OPTIONS].map((option) => ({ value: option, label: option === 'All' ? 'All categories' : option }))}
            />
            <Select
              size="large"
              value={statusFilter}
              onChange={setStatusFilter}
              className="min-w-44"
              aria-label="Statuses"
              options={['All', ...STATUS_OPTIONS].map((option) => ({ value: option, label: option === 'All' ? 'All statuses' : option }))}
            />
            <Button
              size="large"
              icon={<FunnelIcon className="h-[18px] w-[18px]" />}
              onClick={() => setFiltersOpen(true)}
            >
              More filters{activeFilterCount > 0 && <span className="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700">{activeFilterCount}</span>}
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
          Projects could not be loaded. Check that the projects endpoint is available.
        </p>
      ) : viewMode === 'list' ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <SimpleTable
            data={filteredProjects}
            loading={isPending}
            keyField="_id"
            pagination={{
              page: 1,
              limit: filteredProjects.length || 10,
              total: filteredProjects.length,
              totalPages: 1,
            }}
            emptyTitle="No projects found"
            emptyDescription="Try adjusting your search or filter criteria."
            columns={[
              {
                accessorKey: 'title',
                header: 'Project',
                cell: (info) => {
                  const p = info.row?.original;
                  const cover = getProjectImages(p)[0];
                  return (
                    <div className="flex items-center gap-3">
                      {cover ? (
                        <img
                          src={cover}
                          alt=""
                          loading="lazy"
                          className="h-11 w-11 shrink-0 rounded-lg border border-gray-200 object-cover"
                        />
                      ) : (
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-dashed border-gray-200 bg-gray-50 text-gray-400">
                          <PhotoIcon className="h-4 w-4" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="m-0 font-semibold text-gray-900">{p?.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={pillClass('neutral')}>{p?.category}</span>
                          <p className="m-0 text-xs text-gray-500">
                            {formatDate(p?.startDate)} — {formatDate(p?.endDate)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                },
              },
              { accessorKey: 'projectLead', header: 'Lead', cell: (info) => info.row?.original?.projectLead || '—' },
              {
                accessorKey: 'budget',
                header: 'Budget',
                cell: (info) => {
                  const p = info.row?.original;
                  return <span className="text-[13px] font-medium tabular-nums text-gray-900">₦{(Number(p?.budget) || 0).toLocaleString()}</span>;
                },
              },
              {
                accessorKey: 'targetBeneficiaries',
                header: 'Beneficiaries',
                cell: (info) => {
                  const p = info.row?.original;
                  return <span className="text-[13px] tabular-nums text-gray-700">{(Number(p?.targetBeneficiaries) || 0).toLocaleString()} target</span>;
                },
              },
              {
                accessorKey: 'progress',
                header: 'Progress',
                cell: (info) => {
                  const p = info.row?.original;
                  return <Progress percent={p?.progress ?? 0} size="small" strokeColor={p?.progress >= 100 ? 'var(--color-primary-700)' : 'var(--color-primary-600)'} railColor="var(--color-primary-100)" />;
                },
              },
              {
                accessorKey: 'status',
                header: 'Status',
                cell: (info) => <span className={getStatusBadge(info.row?.original?.status)}>{info.row?.original?.status}</span>,
              },
              {
                id: 'actions',
                header: 'Actions',
                cell: (info) => <ActionMenu project={info.row?.original} />,
              },
            ]}
          />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredProjects.length === 0 && (
            <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-12 text-center">
              <p className="m-0 font-semibold text-gray-900">No projects found</p>
              <p className="m-0 mt-1 text-sm text-gray-500">Try adjusting your search or filter criteria.</p>
            </div>
          )}
          {filteredProjects.map((p) => {
            const cover = getProjectImages(p)[0];
            return (
            <article
              key={p._id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-transform hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm"
            >
              <div className="relative h-40 w-full overflow-hidden bg-gray-50">
                {cover ? (
                  <img
                    src={cover}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <span className="grid h-full w-full place-items-center text-gray-300">
                    <PhotoIcon className="h-7 w-7" />
                  </span>
                )}
              </div>

              <div className="p-5 pb-4">
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className={getStatusBadge(p.status)}>{p.status}</span>
                  <span className={pillClass('neutral')}>{p.category}</span>
                </div>
                <h3 className="m-0 text-[15px] font-semibold leading-snug text-gray-900 line-clamp-2">{p.title}</h3>
                <p className="m-0 mt-2 flex items-center gap-1 text-xs text-gray-500">
                  <UserIcon className="h-3.5 w-3.5 shrink-0" />
                  {p.projectLead || 'Unassigned'}
                </p>
                <p className="m-0 mt-1 text-xs text-gray-400">
                  {formatDate(p.startDate)} — {formatDate(p.endDate)}
                </p>
              </div>

              <div className="px-5 pb-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span className="text-gray-500">Budget</span>
                    <span className="tabular-nums font-semibold text-gray-700">₦{(Number(p.budget) || 0).toLocaleString()}</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span className="text-gray-500">Target beneficiaries</span>
                    <span className="tabular-nums font-semibold text-gray-700">{(Number(p.targetBeneficiaries) || 0).toLocaleString()}</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span className="text-gray-500">Progress</span>
                    <span className="tabular-nums font-semibold text-gray-700">{p.progress ?? 0}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div className={`h-full rounded-full ${p.progress >= 100 ? 'bg-primary-700' : 'bg-primary-500'}`} style={{ width: `${Math.min(p.progress ?? 0, 100)}%` }} />
                  </div>
                </div>
              </div>

              <div className="mt-auto flex items-center justify-end gap-0.5 border-t border-gray-100 px-4 py-3">
                <Tooltip title="View details">
                  <Button type="text" size="small" icon={<EyeIcon className="h-4 w-4" />} onClick={() => handleView(p)} />
                </Tooltip>
                <Tooltip title="Edit project">
                  <Button type="text" size="small" icon={<PencilIcon className="h-4 w-4" />} onClick={() => handleEdit(p)} />
                </Tooltip>
                <Tooltip title="Delete project">
                  <Button type="text" size="small" danger icon={<TrashIcon className="h-4 w-4" />} onClick={() => confirmDelete(p)} />
                </Tooltip>
              </div>
            </article>
            );
          })}
        </motion.div>
      )}

      <Drawer
        isOpen={showCreateDrawer}
        onClose={closeDrawers}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Create new project</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Add a new project with budget, timeline and target beneficiaries
            </p>
          </div>
        }
        position="right"
        width={720}
      >
        <ProjectForm onClose={closeDrawers} onSubmitted={closeDrawers} />
      </Drawer>

      <Drawer
        isOpen={showViewDrawer}
        onClose={closeDrawers}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Project details</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              {selectedProject?.title || 'Project overview'}
            </p>
          </div>
        }
        position="right"
        width={680}
      >
        <ProjectDetails
          project={selectedProject}
          onClose={closeDrawers}
          onEdit={() => handleEdit(selectedProject)}
        />
      </Drawer>

      <Drawer
        isOpen={showEditDrawer}
        onClose={closeDrawers}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Edit project</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Update project details
            </p>
          </div>
        }
        position="right"
        width={720}
      >
        <EditProjectForm
          project={selectedProject}
          onClose={closeDrawers}
          onSubmitted={closeDrawers}
        />
      </Drawer>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedProject(null);
        }}
        onConfirm={handleDelete}
        title="Delete project"
        message={`Are you sure you want to delete "${selectedProject?.title}"? This action cannot be undone.`}
        type="danger"
        confirmText="Delete"
        loading={isDeleting}
      />

      <MoreFiltersDrawer
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={[
          {
            key: 'lead',
            label: 'Project Lead',
            placeholder: 'All leads',
            options: leadOptions,
            description: 'Filter projects by their lead person',
          },
        ]}
        filterValues={{ lead: moreFilters.lead ?? 'All' }}
        onFilterChange={(key, value) =>
          setMoreFilters((prev) => ({ ...prev, [key]: value === 'All' ? undefined : value }))
        }
        onReset={() => setMoreFilters({ lead: undefined })}
        title="Project Filters"
        subtitle="Refine your project search with additional filters"
        activeFilterCount={activeFilterCount}
        resultCount={filteredProjects.length}
        resultLabel="projects"
      />
    </div>
  );
}

export default ProjectManagement;