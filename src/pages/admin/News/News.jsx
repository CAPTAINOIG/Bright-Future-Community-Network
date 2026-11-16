import { useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CalendarIcon,
} from '@heroicons/react/24/outline';
import { Drawer, ConfirmDialog, Dropdown } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { motion } from 'framer-motion';
import { Avatar, Button, Input, Select, Tooltip } from 'antd';
import { Eye as EyeStatIcon, FilePen as FilePenIcon, Globe as GlobeIcon, Newspaper as NewspaperIcon } from 'lucide-react';
import { PageIntro, StatCard, pillClass, ViewToggle } from '../components/AdminUI';
import { MoreFiltersDrawer } from '../components/MoreFiltersDrawer';
import { useGetAllNews, useGetNewsStats, useDeleteNews, useUpdateNews } from '../../../api/news';
import { Toaster, toast } from 'sonner';
import NewsForm from '../../../components/forms/NewsForm';
import NewsDetails from './NewsDetails';
import EditNewsForm from '../../../components/forms/EditNewsForm';
import { categoryOptions, getStatusBadge, statusOptions } from './UtilsNews';

export default function NewsManagement() {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [moreFilters, setMoreFilters] = useState({ featured: undefined });

  const { data: response, isPending: isNewsPending } = useGetAllNews({
    page, limit: 20, search: searchTerm,
    status: statusFilter,
    category: categoryFilter,
  });
  const isNewsLoading = isNewsPending;
  const { data: statsResponse, isPending: isNewsStatsLoading } = useGetNewsStats();
  const { mutateAsync: updateNews, isPending: isUpdatingNewsLoading } = useUpdateNews();
  const { mutateAsync: deleteNews, isPending: isDeleting } = useDeleteNews();

  const [showCreateDrawer, setShowCreateDrawer] = useState(false);
  const [showEditDrawer, setShowEditDrawer] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);

  const articles = response?.data?.news ?? [];
  const pagination = response?.data?.pagination ?? {};
  const stats = statsResponse?.data?.articles ?? {};

  const totalArticles = stats.total ?? articles.length;
  const publishedCount = stats.published ?? 0;
  const pendingCount = stats.pending ?? 0;
  const featuredCount = stats.featured ?? 0;

  const filteredArticles = useMemo(() => {
    if (!moreFilters.featured) return articles;
    return articles.filter((a) => a?.isFeatured === true);
  }, [articles, moreFilters.featured]);

  const activeFilterCount = [moreFilters.featured !== undefined].filter(Boolean).length;

  const openAddArticle = () => {
    setSelectedArticle(null);
    setShowCreateDrawer(true);
  };

  const handleEdit = (article) => {
    setSelectedArticle(article);
    setShowDetailsDrawer(false);
    setShowEditDrawer(true);
  };

  const handleNewDetails = (article) => {
    setSelectedArticle(article);
    setShowDetailsDrawer(true);
  };

  const closeEditDrawer = () => {
    setShowEditDrawer(false);
    setTimeout(() => setSelectedArticle(null), 300);
  };

  const closeDetailsDrawer = () => {
    setShowDetailsDrawer(false);
    setTimeout(() => setSelectedArticle(null), 300);
  };

  const handleChangeStatus = async (article, status) => {
    try {
      await updateNews({ id: article._id, data: { status } });
      toast.success('Article status updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update article status.');
    }
  };

  const handleDelete = async () => {
    if (!selectedArticle?._id) return;
    try {
      await deleteNews(selectedArticle._id);
      toast.success('Article deleted successfully!');
      setShowDeleteDialog(false);
      setSelectedArticle(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete article.');
    }
  };

  const newsActions = (article) => [
    { label: 'Preview article', icon: EyeIcon, onClick: () => handleNewDetails(article) },
    { label: 'Edit article', icon: PencilIcon, onClick: () => handleEdit(article) },
    {
      label: 'Delete article',
      icon: TrashIcon,
      onClick: () => {
        setSelectedArticle(article);
        setShowDeleteDialog(true);
      },
    },
  ];

  const NewsAction = ({ article }) => (
    <div className="flex items-center gap-0.5">
      {newsActions(article).map((action, idx) => (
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

  const tableColumns = [
    { accessorKey: 'imageUrl', header: 'Image Preview', cell: (info) => <img src={info.row?.original?.imageUrl} className="w-[100px] h-[100px] object-cover rounded-md" alt="Preview" /> },
    {
      accessorKey: 'title',
      header: 'Article',
      cell: (info) => {
        const a = info.row?.original;
        return (
          <div>
            <p className="m-0 font-semibold text-gray-900 max-w-[320px] truncate">{a?.title}</p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className={pillClass('neutral')}>{a?.category}</span>
              <p className="m-0 inline-flex items-center gap-1 text-xs text-gray-500">
                <CalendarIcon className="h-3 w-3" />
                {a?.publishedAt ? new Date(a.publishedAt).toLocaleDateString() : a?.createdAt ? new Date(a.createdAt).toLocaleDateString() : '—'}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'author',
      header: 'Author / Source',
      cell: (info) => {
        const a = info.row?.original;
        const displayName = a?.author || a?.sourceName || 'Unknown';
        return (
          <div className="flex items-center gap-2">
            <Avatar size={32} className="!bg-primary-50 !text-xs !font-semibold !text-primary-700">
              {displayName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
            </Avatar>
            <span className="text-[13px] text-gray-700">{displayName}</span>
          </div>
        );
      },
    },
    { accessorKey: 'views', header: 'Views', cell: (info) => <p className="m-0 text-[13px] text-gray-700">{(info.row?.original?.views ?? 0).toLocaleString()}</p> },
    { accessorKey: 'likes', header: 'Likes', cell: (info) => <p className="m-0 text-[13px] text-gray-700">{info.row?.original?.likes ?? 0}</p> },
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
      cell: (info) => <NewsAction article={info.row?.original} />,
    },
  ];

  return (
    <div className="space-y-6">
      <Toaster position='top-right' />
      <PageIntro
        title="News management"
        description="Publish and manage BFCN news articles"
        actions={
          <Button type="primary" size="large" icon={<PlusIcon className="h-5 w-5" />} onClick={openAddArticle}>
            New article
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
          { label: 'Total articles', value: totalArticles.toLocaleString(), change: 'Total posts', icon: NewspaperIcon },
          { label: 'Published', value: publishedCount.toLocaleString(), change: 'Public articles', icon: GlobeIcon },
          { label: 'Pending', value: pendingCount.toLocaleString(), change: 'Awaiting review', icon: FilePenIcon, tone: 'accent' },
          { label: 'Featured', value: featuredCount.toLocaleString(), change: 'Highlighted articles', icon: EyeStatIcon, tone: 'accent' },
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
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setPage(1);
            }}
            placeholder="Search articles by title, author, or category..."
            prefix={<MagnifyingGlassIcon className="h-[18px] w-[18px] text-gray-400" />}
            className="min-w-0 flex-1"
          />
          <div className="flex flex-wrap gap-3 items-center">
            <Select
              size="large"
              value={categoryFilter}
              onChange={(val) => { setCategoryFilter(val); setPage(1); }}
              className="min-w-44"
              aria-label="Categories"
              options={categoryOptions?.map((option) => ({ value: option.value, label: option.label }))}
            />
            <Select
              size="large"
              value={statusFilter}
              onChange={(val) => { setStatusFilter(val); setPage(1); }}
              className="min-w-44"
              aria-label="Statuses"
              options={['All', 'published', 'pending', 'rejected', 'archived'].map((option) => ({ value: option, label: option === 'All' ? 'All statuses' : option.charAt(0).toUpperCase() + option.slice(1) }))}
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
              onClick={() => toast.success('Articles exported as CSV')}
            >
              Export
            </Button>
          </div>
        </div>
      </motion.div>

      {viewMode === 'list' ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <SimpleTable
            data={filteredArticles}
            columns={tableColumns}
            pagination={pagination}
            onPageChange={setPage}
            keyField="_id"
            loading={isNewsLoading}
            emptyTitle="No articles found"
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
          {filteredArticles.length === 0 && !isNewsLoading && (
            <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-12 text-center">
              <p className="m-0 font-semibold text-gray-900">No articles found</p>
              <p className="m-0 mt-1 text-sm text-gray-500">Try adjusting your search or filter criteria.</p>
            </div>
          )}
          {filteredArticles.map((a) => {
            const displayName = a?.author || a?.sourceName || 'Unknown';
            return (
              <article
                key={a._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-transform hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm"
              >
                {a?.imageUrl ? (
                  <div className="relative aspect-[16/9] overflow-hidden bg-gray-100">
                    <img
                      src={a.imageUrl}
                      alt={a.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute right-3 top-3">
                      <span className={getStatusBadge(a?.status)}>{a?.status}</span>
                    </span>
                  </div>
                ) : (
                  <div className="flex aspect-[16/9] items-center justify-center bg-primary-50">
                    <NewspaperIcon size={32} className="text-primary-300" />
                  </div>
                )}

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      <span className={pillClass('neutral')}>{a?.category}</span>
                      {!a?.imageUrl && <span className={getStatusBadge(a?.status)}>{a?.status}</span>}
                    </div>
                    <h3 className="m-0 line-clamp-2 text-[15px] font-semibold leading-snug text-gray-900">{a?.title}</h3>
                    <p className="m-0 mt-1 text-xs text-gray-500">
                      by {displayName} ·{' '}
                      {a?.publishedAt
                        ? new Date(a.publishedAt).toLocaleDateString()
                        : a?.createdAt
                        ? new Date(a.createdAt).toLocaleDateString()
                        : '—'}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3">
                    <p className="m-0 text-xs text-gray-500">
                      {(a?.views ?? 0).toLocaleString()} views · {a?.likes ?? 0} likes
                    </p>
                    <div className="flex items-center gap-0.5">
                      <Tooltip title="Preview article">
                        <Button type="text" size="small" icon={<EyeIcon className="h-4 w-4" />} onClick={() => handleNewDetails(a)} />
                      </Tooltip>
                      <Tooltip title="Edit article">
                        <Button type="text" size="small" icon={<PencilIcon className="h-4 w-4" />} onClick={() => handleEdit(a)} />
                      </Tooltip>
                      <Tooltip title="Delete article">
                        <Button type="text" size="small" danger icon={<TrashIcon className="h-4 w-4" />} onClick={() => { setSelectedArticle(a); setShowDeleteDialog(true); }} />
                      </Tooltip>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </motion.div>
      )}

      <Drawer
        isOpen={showCreateDrawer}
        onClose={() => setShowCreateDrawer(false)}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Write new article</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Create a new news article for publication
            </p>
          </div>
        }
        position="right"
        width={720}
      >
        <NewsForm
          onClose={() => setShowCreateDrawer(false)}
          onSubmitted={() => setShowCreateDrawer(false)}
        />
      </Drawer>

      <Drawer
        isOpen={showDetailsDrawer}
        onClose={closeDetailsDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">News details</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Full profile for {selectedArticle?.title || 'this article'}
            </p>
          </div>
        }
        position="right"
        width={600}
      >
        <NewsDetails
          news={selectedArticle}
          onEdit={() => handleEdit(selectedArticle)}
          onClose={closeDetailsDrawer}
        />
      </Drawer>

      <Drawer
        isOpen={showEditDrawer}
        onClose={closeEditDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Edit article</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Update the details of this article
            </p>
          </div>
        }
        position="right"
        width={720}
      >
        <EditNewsForm
          key={selectedArticle?._id || 'edit'}
          article={selectedArticle}
          onClose={closeEditDrawer}
        />
      </Drawer>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedArticle(null);
        }}
        onConfirm={handleDelete}
        title="Delete article"
        message={`Are you sure you want to delete "${selectedArticle?.title}"? This action cannot be undone.`}
        type="danger"
        confirmText="Delete"
        loading={isDeleting}
      />

      <MoreFiltersDrawer
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={[
          {
            key: 'featured',
            label: 'Featured only',
            placeholder: 'All articles',
            options: [{ value: 'yes', label: 'Featured articles only' }],
            description: 'Show only featured (highlighted) articles',
          },
        ]}
        filterValues={{ featured: moreFilters.featured ?? 'All' }}
        onFilterChange={(key, value) =>
          setMoreFilters((prev) => ({ ...prev, [key]: value === 'All' ? undefined : value }))
        }
        onReset={() => setMoreFilters({ featured: undefined })}
        title="Article Filters"
        subtitle="Refine your article search with additional filters"
        activeFilterCount={activeFilterCount}
        resultCount={filteredArticles.length}
        resultLabel="articles"
      />
    </div>
  );
}
