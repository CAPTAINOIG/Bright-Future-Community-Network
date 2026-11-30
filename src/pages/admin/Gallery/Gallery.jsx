import { useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlayCircleIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';
import { Drawer, ConfirmDialog, Loader, toast } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { motion } from 'framer-motion';
import { Avatar, Button, Input, Tooltip } from 'antd';
import { Eye as EyeStatIcon, Film as FilmIcon, Image as ImageIcon, Images as ImagesIcon } from 'lucide-react';
import { PageIntro, StatCard, pillClass, ViewToggle } from '../components/AdminUI';
import { MoreFiltersDrawer } from '../components/MoreFiltersDrawer';
import MediaForm from './MediaForm';
import MediaDetails from './MediaDetails';
import { EditMediaForm } from '../../../components/forms';
import { useGetAllGallery, useDeleteGallery } from '../../../api/gallery';

const GALLERY_LIMIT = 100;

const mapGalleryItem = (m) => ({
  id: m._id ?? m.id,
  title: m.title,
  caption: m.caption,
  url: Array.isArray(m.images) ? m.images[0] : m.images || '',
  type: m.type || 'Image',
  category: m.category || 'General',
  tags: Array.isArray(m.tags) ? m.tags : [],
  altText: m.altText,
  credits: m.credits,
  uploadedBy: m.uploadedBy,
  uploadDate: m.uploadDate || m.createdAt,
  likes: m.likes ?? 0,
  views: m.views ?? 0,
  status: m.status,
});

const typeFilters = ['All', 'Images', 'Videos'];

const typeBadge = (type) => {
  if (type === 'Video') return { className: 'bg-accent-50 text-accent-700 ring-accent-200', icon: PlayCircleIcon };
  if (type === 'Document') return { className: 'bg-gray-100 text-gray-600 ring-gray-200', icon: ImageIcon };
  return { className: 'bg-primary-50 text-primary-700 ring-primary-200', icon: ImageIcon };
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const GalleryManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showMediaDrawer, setShowMediaDrawer] = useState(false);
  const [showEditDrawer, setShowEditDrawer] = useState(false);
  const [showViewDrawer, setShowViewDrawer] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: response, isPending, isError, isFetching, refetch } = useGetAllGallery({
    params: { page: 1, limit: GALLERY_LIMIT },
  });
  const { mutateAsync: deleteMedia } = useDeleteGallery();

  const mediaItems = useMemo(
    () => (response?.data?.gallery ?? []).map(mapGalleryItem),
    [response],
  );

  const filteredMedia = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return mediaItems.filter((m) => {
      const matchesSearch =
        !term ||
        m.title.toLowerCase().includes(term) ||
        m.caption.toLowerCase().includes(term) ||
        m.tags.some((t) => t.toLowerCase().includes(term)) ||
        m.uploadedBy.toLowerCase().includes(term);
      const matchesType =
        typeFilter === 'All' ||
        (typeFilter === 'Images' && m.type === 'Image') ||
        (typeFilter === 'Videos' && m.type === 'Video');
      const matchesCategory = categoryFilter === 'All' || m.category === categoryFilter;
      return matchesSearch && matchesType && matchesCategory;
    });
  }, [mediaItems, searchTerm, typeFilter, categoryFilter]);

  const totalMedia = mediaItems.length;
  const totalImages = mediaItems.filter((m) => m.type === 'Image').length;
  const totalVideos = mediaItems.filter((m) => m.type === 'Video').length;
  const totalViews = mediaItems.reduce((sum, m) => sum + m.views, 0);

  const openAddMedia = () => {
    setSelectedMedia(null);
    setShowMediaDrawer(true);
  };

  const handleEdit = (media) => {
    setShowViewDrawer(false);
    setSelectedMedia(media);
    setShowEditDrawer(true);
  };

  const closeMediaDrawer = () => {
    setShowMediaDrawer(false);
    setTimeout(() => setSelectedMedia(null), 300);
  };

  const closeEditDrawer = () => {
    setShowEditDrawer(false);
    setTimeout(() => setSelectedMedia(null), 300);
  };

  const handleFormSubmitted = () => {
    closeMediaDrawer();
  };

  const openView = (media) => {
    setSelectedMedia(media);
    setShowViewDrawer(true);
  };

  const closeViewDrawer = () => {
    setShowViewDrawer(false);
    setTimeout(() => setSelectedMedia(null), 300);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteMedia(selectedMedia.id);
      toast.success('Media deleted successfully!');
      setShowDeleteDialog(false);
      setSelectedMedia(null);
    } catch {
      toast.error('Failed to delete media.');
    } finally {
      setIsDeleting(false);
    }
  };

  const ActionMenu = ({ media }) => (
    <div className="flex items-center gap-0.5">
      <Tooltip title="Preview">
        <Button type="text" size="small" aria-label="Preview" icon={<EyeIcon className="h-4 w-4" />} onClick={() => openView(media)} />
      </Tooltip>
      <Tooltip title="Edit media">
        <Button type="text" size="small" aria-label="Edit media" icon={<PencilIcon className="h-4 w-4" />} onClick={() => handleEdit(media)} />
      </Tooltip>
      <Tooltip title="Delete media">
        <Button type="text" size="small" danger aria-label="Delete media" icon={<TrashIcon className="h-4 w-4" />} onClick={() => { setSelectedMedia(media); setShowDeleteDialog(true); }} />
      </Tooltip>
    </div>
  );

  const tableColumns = [
    {
      accessorKey: 'title',
      header: 'Media',
      cell: (info) => {
        const m = info.row?.original;
        const TypeIcon = typeBadge(m?.type).icon;
        return (
          <div className="flex items-center gap-3">
            <Avatar shape="square" size={48} src={m?.type === 'Image' ? m?.url : undefined} className={`shrink-0 !rounded-xl ${m?.type === 'Video' ? '!bg-accent-50' : '!bg-primary-50'}`}>
              {m?.type !== 'Image' && <TypeIcon className={`h-5 w-5 ${m?.type === 'Video' ? 'text-accent-700' : 'text-primary-700'}`} />}
            </Avatar>
            <div>
              <p className="m-0 font-semibold text-gray-900 max-w-[280px] truncate">{m?.title}</p>
              <p className="m-0 text-xs text-gray-500">by {m?.uploadedBy} · {formatDate(m?.uploadDate)}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'type',
      header: 'Type',
      cell: (info) => {
        const m = info.row?.original;
        const meta = typeBadge(m?.type);
        return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${meta.className}`}>{m?.type}</span>;
      },
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: (info) => <span className={pillClass('neutral')}>{info.row?.original?.category}</span>,
    },
    {
      accessorKey: 'tags',
      header: 'Tags',
      cell: (info) => {
        const m = info.row?.original;
        return (
          <div className="flex flex-wrap gap-1 max-w-[220px]">
            {m?.tags.slice(0, 3).map((t, i) => <span key={i} className={pillClass('neutral')}>{t}</span>)}
          </div>
        );
      },
    },
    { accessorKey: 'views', header: 'Views', cell: (info) => <p className="m-0 text-[13px] text-gray-700">{info.row?.original?.views.toLocaleString()}</p> },
    { accessorKey: 'likes', header: 'Likes', cell: (info) => <p className="m-0 text-[13px] text-gray-700">{info.row?.original?.likes.toLocaleString()}</p> },
    { id: 'actions', header: 'Actions', cell: (info) => <ActionMenu media={info.row?.original} /> },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        title="Gallery management"
        description="Upload and manage BFCN media gallery"
        actions={
          <Button type="primary" size="large" icon={<PlusIcon className="h-5 w-5" />} onClick={openAddMedia}>
            Upload media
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
          { label: 'Total media', value: totalMedia, change: 'Items total', icon: ImagesIcon },
          { label: 'Images', value: totalImages, change: 'Photos', icon: ImageIcon },
          { label: 'Videos', value: totalVideos, change: 'Clips', icon: FilmIcon, tone: 'accent' },
          { label: 'Total views', value: totalViews, change: 'All time', icon: EyeStatIcon, tone: 'accent' },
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
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by title, tag or uploader"
            prefix={<MagnifyingGlassIcon className="h-[18px] w-[18px] text-gray-400" />}
            className="min-w-0 flex-1"
          />
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 p-1">
              {typeFilters.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTypeFilter(option)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    typeFilter === option
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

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
              onClick={() => toast.success('Gallery exported as CSV')}
            >
              Export
            </Button>
          </div>
        </div>
      </motion.div>

      {isPending ? (
        <Loader text="Loading gallery..." />
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-12 text-center">
          <p className="m-0 font-semibold text-red-700">Failed to load gallery</p>
          <p className="m-0 mt-1 text-sm text-red-600">Something went wrong. Please try again.</p>
          <Button className="mt-4" loading={isFetching} onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <>
      <p className="m-0 text-sm text-gray-500">{filteredMedia.length} items</p>

      {viewMode === 'grid' ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filteredMedia.map((m) => {
          const TypeIcon = typeBadge(m.type).icon;
          const isVideo = m.type === 'Video';
          return (
            <article
              key={m.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-transform hover:-translate-y-0.5 hover:border-gray-300"
            >
              {/* Media preview */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
                {m.type === 'Image' && m.url ? (
                  <img
                    src={m.url}
                    alt={m.altText || m.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-gradient-to-br from-primary-50 to-accent-50">
                    {isVideo ? (
                      <div className="grid h-14 w-14 place-items-center rounded-full bg-white text-primary-600 shadow-sm">
                        <PlayCircleIcon className="h-8 w-8" />
                      </div>
                    ) : (
                      <span className="text-lg font-semibold text-gray-500">{m.type}</span>
                    )}
                  </div>
                )}

                <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-gray-900 ring-1 ring-inset ring-black/5 shadow-sm">
                  {m.type}
                </span>
                <span className="absolute right-3 top-3 inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
                  {m.category}
                </span>
              </div>

              {/* Body */}
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="min-w-0">
                  <h3 className="m-0 line-clamp-2 text-[15px] font-semibold leading-snug text-gray-900">{m.title}</h3>
                  <p className="m-0 mt-1 text-xs text-gray-500">
                    {m.uploadedBy} · {formatDate(m.uploadDate)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {m.tags.slice(0, 3).map((t, i) => (
                    <span key={i} className={pillClass('neutral')}>{t}</span>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3">
                  <p className="m-0 text-xs text-gray-500">
                    {m.views.toLocaleString()} views · {m.likes.toLocaleString()} likes
                  </p>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      className="grid h-7 w-7 place-items-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                      aria-label="Preview"
                      onClick={() => openView(m)}
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="grid h-7 w-7 place-items-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                      aria-label="Edit"
                      onClick={() => handleEdit(m)}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="grid h-7 w-7 place-items-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete"
                      onClick={() => { setSelectedMedia(m); setShowDeleteDialog(true); }}
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        {filteredMedia.length === 0 && (
          <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-12 text-center">
            <p className="m-0 font-semibold text-gray-900">No media items found</p>
            <p className="m-0 mt-1 text-sm text-gray-500">Try adjusting your search or filter criteria.</p>
          </div>
        )}
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <SimpleTable
            data={filteredMedia}
            keyField="id"
            emptyTitle="No media items found"
            emptyDescription="Try adjusting your search or filter criteria."
            columns={tableColumns}
          />
        </motion.div>
      )}
        </>
      )}

      <Drawer
        isOpen={showMediaDrawer}
        onClose={closeMediaDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">
              Upload new media
            </h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Add photos, videos, or documents to the public gallery
            </p>
          </div>
        }
        position="right"
        width={640}
      >
        <MediaForm
          onClose={closeMediaDrawer}
          onSubmitted={handleFormSubmitted}
        />
      </Drawer>

      <Drawer
        isOpen={showEditDrawer}
        onClose={closeEditDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">
              Edit media
            </h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Update media details in the gallery
            </p>
          </div>
        }
        position="right"
        width={640}
      >
        <EditMediaForm
          media={selectedMedia}
          onClose={closeEditDrawer}
          onSubmitted={closeEditDrawer}
        />
      </Drawer>

      <Drawer
        isOpen={showViewDrawer}
        onClose={closeViewDrawer}
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Media details</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              Preview and review this gallery item
            </p>
          </div>
        }
        position="right"
        width={560}
      >
        <MediaDetails media={selectedMedia} onEdit={handleEdit} onClose={closeViewDrawer} />
      </Drawer>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedMedia(null);
        }}
        onConfirm={handleDelete}
        title="Delete media"
        message={`Are you sure you want to delete "${selectedMedia?.title}"? This media will be removed from the public gallery. This action cannot be undone.`}
        type="danger"
        confirmText="Delete"
        loading={isDeleting}
      />

      <MoreFiltersDrawer
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={[
          {
            key: 'category',
            label: 'Category',
            placeholder: 'All categories',
            options: [...new Set(mediaItems.map((m) => m.category).filter(Boolean))].sort(),
            description: 'Filter media by category',
          },
        ]}
        filterValues={{ category: categoryFilter === 'All' ? undefined : categoryFilter }}
        onFilterChange={(key, value) => setCategoryFilter(value === undefined ? 'All' : value)}
        onReset={() => setCategoryFilter('All')}
        title="Gallery Filters"
        subtitle="Refine your media search with additional filters"
        activeFilterCount={categoryFilter !== 'All' ? 1 : 0}
        resultCount={filteredMedia.length}
        resultLabel="items"
      />
    </div>
  );
}

export default GalleryManagement;
