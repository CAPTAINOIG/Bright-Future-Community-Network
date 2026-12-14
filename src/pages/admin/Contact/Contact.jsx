import { useEffect, useState } from 'react';
import { Eye, MailOpen, Inbox, AlertTriangle, Archive, Reply, CheckCircle2, Trash2, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button, Tooltip } from 'antd';
import { Drawer, ConfirmDialog, Dropdown, toast } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { PageIntro, StatCard, ViewToggle, pillClass } from '../components/AdminUI';
import AdminFilterBar from '../../../components/admin/AdminFilterBar';
import ContactMessageDetails from './ContactMessageDetails';
import ReplyMessageForm from './ReplyMessageForm';
import { useGetContact, useUpdateContact, useDeleteContact } from '../../../api/contact';
import { contactStatusMenu, formatMessageDate, messagePriorityBadge, messageStatusBadge } from './utilsContact';

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 350;

const contactStatusOptions = ['All', 'Unread', 'Read', 'Replied', 'Archived'];
const contactCategoryOptions = ['All', 'Partnership', 'Volunteer', 'Donation', 'Feedback', 'Support'];
const contactPriorityOptions = ['All', 'High', 'Medium', 'Low'];

const useDebouncedValue = (value, delay = SEARCH_DEBOUNCE_MS) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timeoutId);
  }, [value, delay]);

  return debouncedValue;
};

const getInitials = (name) =>
  (name || '')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';

const Contact = () => {
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('list');

  const [selected, setSelected] = useState(null);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [showReplyDrawer, setShowReplyDrawer] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { data: response, isPending, isError, refetch } = useGetContact({
    page,
    limit: PAGE_SIZE,
    search,
    category: categoryFilter === 'All' ? undefined : categoryFilter,
    status: statusFilter === 'All' ? undefined : statusFilter,
    priority: priorityFilter === 'All' ? undefined : priorityFilter,
  });

  // Lightweight summary queries (limit 1) so the stat cards reflect the whole inbox.
  const { data: totalResponse } = useGetContact({ page: 1, limit: 1 });
  const { data: unreadResponse } = useGetContact({ page: 1, limit: 1, status: 'Unread' });
  const { data: highPriorityResponse } = useGetContact({ page: 1, limit: 1, priority: 'High' });
  const { data: repliedResponse } = useGetContact({ page: 1, limit: 1, status: 'Replied' });

  const { mutateAsync: updateContact } = useUpdateContact();
  const { mutateAsync: deleteContact } = useDeleteContact();

  const messages = response?.data?.contacts ?? [];
  const pagination = response?.data?.pagination ?? {};

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, categoryFilter, priorityFilter]);

  const stats = {
    total: totalResponse?.data?.pagination?.total ?? 0,
    unread: unreadResponse?.data?.pagination?.total ?? 0,
    highPriority: highPriorityResponse?.data?.pagination?.total ?? 0,
    replied: repliedResponse?.data?.pagination?.total ?? 0,
  };

  const statCards = [
    { label: 'Total messages', value: stats.total, icon: Inbox },
    { label: 'Unread', value: stats.unread, icon: MailOpen },
    { label: 'High priority', value: stats.highPriority, icon: AlertTriangle, tone: 'accent' },
    { label: 'Replied', value: stats.replied, icon: CheckCircle2, tone: 'accent' },
  ];

  const patchStatus = async (message, status, successMessage) => {
    try {
      await updateContact({ id: message._id, status });
      setSelected((prev) => (prev && prev._id === message._id ? { ...prev, status } : prev));
      if (successMessage) toast.success(successMessage);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Could not update this message.');
    }
  };

  const statusDropdown = (message) => (
    <Dropdown
      items={contactStatusMenu
        .filter((option) => option.value !== message?.status)
        .map((option) => ({
          key: option.value,
          label: option.label,
          icon: option.icon,
          onClick: () => patchStatus(message, option.value, `Marked as ${option.value.toLowerCase()}.`),
        }))}
      trigger={
        <span title="Change status" className={messageStatusBadge(message?.status)}>
          {message?.status}
        </span>
      }
    />
  );

  const handleViewDetails = (message) => {
    setSelected(message);
    setShowDetailsDrawer(true);
    if (message.status === 'Unread') patchStatus(message, 'Read');
  };

  const handleReply = (message) => {
    setSelected(message);
    setShowDetailsDrawer(false);
    setShowReplyDrawer(true);
  };

  const handleArchive = (message) => patchStatus(message, 'Archived', 'Message archived.');

  const handleReplySent = () => {
    setSelected((prev) => (prev ? { ...prev, status: 'Replied' } : prev));
  };

  const confirmDelete = (message) => {
    setSelected(message);
    setShowDeleteDialog(true);
  };

  const handleDelete = async () => {
    if (!selected?._id) return;
    try {
      await deleteContact(selected._id);
      toast.success('Message deleted.');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Could not delete this message.');
    } finally {
      setShowDeleteDialog(false);
      setSelected(null);
    }
  };

  const closeDrawers = () => {
    setShowDetailsDrawer(false);
    setShowReplyDrawer(false);
    setTimeout(() => setSelected(null), 300);
  };

  const MessageActions = ({ message }) => (
    <div className="flex items-center gap-0.5">
      <Tooltip title="View message">
        <Button type="text" size="small" aria-label="View message" icon={<Eye size={16} />} onClick={() => handleViewDetails(message)} />
      </Tooltip>
      <Tooltip title="Reply">
        <Button type="text" size="small" aria-label="Reply" icon={<Reply size={16} />} onClick={() => handleReply(message)} />
      </Tooltip>
      <Tooltip title="Archive">
        <Button type="text" size="small" aria-label="Archive" icon={<Archive size={16} />} onClick={() => handleArchive(message)} disabled={message.status === 'Archived'} />
      </Tooltip>
      <Tooltip title="Delete">
        <Button type="text" size="small" danger aria-label="Delete" icon={<Trash2 size={16} />} onClick={() => confirmDelete(message)} />
      </Tooltip>
    </div>
  );

  const tableColumns = [
    {
      accessorKey: 'fullname',
      header: 'Sender',
      cell: (info) => {
        const m = info.row?.original;
        return (
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-50 text-xs font-semibold text-primary-700">
              {getInitials(m?.fullname)}
            </div>
            <div className="min-w-0">
              <p className={`m-0 ${m?.status === 'Unread' ? 'font-semibold' : 'font-medium'} text-gray-900`}>{m?.fullname}</p>
              <p className="m-0 mt-0.5 max-w-[200px] truncate text-xs text-gray-500">{m?.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'subject',
      header: 'Subject',
      cell: (info) => {
        const m = info.row?.original;
        return (
          <div className="min-w-0 max-w-[320px]">
            <p className={`m-0 truncate ${m?.status === 'Unread' ? 'font-semibold' : 'font-medium'} text-gray-900`}>{m?.subject}</p>
            <p className="m-0 mt-0.5 truncate text-xs text-gray-500">{m?.message}</p>
          </div>
        );
      },
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: (info) => <span className={pillClass('neutral')}>{info.row?.original?.category || '—'}</span>,
    },
    {
      accessorKey: 'priority',
      header: 'Priority',
      cell: (info) => <span className={messagePriorityBadge(info.row?.original?.priority)}>{info.row?.original?.priority}</span>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info) => statusDropdown(info.row?.original),
    },
    {
      accessorKey: 'createdAt',
      header: 'Received',
      cell: (info) => (
        <span className="inline-flex items-center gap-1 text-[13px] tabular-nums text-gray-700">
          <Clock size={13} className="text-gray-400" />
          {formatMessageDate(info.row?.original?.createdAt)}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (info) => <MessageActions message={info.row?.original} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        title="Contact messages"
        description="Manage incoming messages and inquiries"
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

      <AdminFilterBar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search messages..."
        filters={[
          { key: 'status', label: 'statuses', value: statusFilter, onChange: setStatusFilter, options: contactStatusOptions },
          { key: 'category', label: 'categories', value: categoryFilter, onChange: setCategoryFilter, options: contactCategoryOptions },
          { key: 'priority', label: 'priorities', value: priorityFilter, onChange: setPriorityFilter, options: contactPriorityOptions },
        ]}
        extra={<ViewToggle viewMode={viewMode} onChange={setViewMode} />}
      />

      {isError ? (
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
          <p className="m-0 font-semibold text-gray-900">We couldn't load messages</p>
          <p className="m-0 mt-1 text-sm text-gray-500">Something went wrong. Please try again.</p>
          <div className="mt-4 flex justify-center">
            <Button onClick={() => refetch()}>Retry</Button>
          </div>
        </div>
      ) : viewMode === 'list' ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <SimpleTable
            data={messages}
            columns={tableColumns}
            loading={isPending}
            pagination={pagination}
            onPageChange={setPage}
            keyField="_id"
            emptyTitle="No messages found"
            emptyDescription="Try adjusting your search or filters."
          />
        </motion.div>
      ) : isPending ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-500">
          Loading messages...
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {messages.length === 0 && (
            <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-12 text-center">
              <p className="m-0 font-semibold text-gray-900">No messages found</p>
              <p className="m-0 mt-1 text-sm text-gray-500">Try adjusting your search or filters.</p>
            </div>
          )}
          {messages.map((message) => (
            <article
              key={message._id}
              className={`group relative flex flex-col rounded-2xl border border-gray-200 bg-white p-5 transition-transform hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm ${
                message.status === 'Unread' ? 'border-l-4 border-l-primary-600' : ''
              }`}
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-50 text-sm font-bold text-primary-700">
                  {getInitials(message.fullname)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="m-0 truncate font-semibold text-gray-900">{message.fullname}</p>
                  <p className="m-0 truncate text-xs text-gray-500">{message.email}</p>
                </div>
              </div>

              <p className="m-0 mb-1 text-sm font-semibold text-gray-900 line-clamp-1">{message.subject}</p>
              <p className="m-0 mb-4 text-sm text-gray-500 line-clamp-2">{message.message}</p>

              <div className="mb-4 flex flex-wrap items-center gap-2">
                {statusDropdown(message)}
                <span className={messagePriorityBadge(message.priority)}>{message.priority}</span>
                {message.category && <span className={pillClass('neutral')}>{message.category}</span>}
              </div>

              <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4">
                <span className="inline-flex items-center gap-1 text-xs tabular-nums text-gray-500">
                  <Clock size={12} />
                  {formatMessageDate(message.createdAt)}
                </span>
                <MessageActions message={message} />
              </div>
            </article>
          ))}

          <div className="col-span-full mt-2">
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  disabled={Number(pagination.page) <= 1}
                  onClick={() => setPage(Number(pagination.page) - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm text-gray-600">
                  Page {Number(pagination.page) || 1} of {Number(pagination.totalPages) || 1}
                </span>
                <Button
                  disabled={Number(pagination.page) >= Number(pagination.totalPages)}
                  onClick={() => setPage(Number(pagination.page) + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      )}

      <Drawer
        isOpen={showDetailsDrawer}
        onClose={closeDrawers}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Message details</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              {selected?.subject || 'Incoming message'}
            </p>
          </div>
        }
        position="right"
        width={680}
      >
        <ContactMessageDetails
          message={selected}
          onReply={handleReply}
          onArchive={handleArchive}
          onDelete={confirmDelete}
          onClose={closeDrawers}
        />
      </Drawer>

      <Drawer
        isOpen={showReplyDrawer}
        onClose={closeDrawers}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Reply to message</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              {selected?.fullname || 'Sender'}
            </p>
          </div>
        }
        position="right"
        width={680}
      >
        <ReplyMessageForm message={selected} onClose={closeDrawers} onSent={handleReplySent} />
      </Drawer>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelected(null);
        }}
        onConfirm={handleDelete}
        title="Delete message"
        message={`Are you sure you want to delete the message from ${selected?.fullname ?? 'this sender'}? This action cannot be undone.`}
        type="danger"
        confirmText="Delete"
      />
    </div>
  );
};

export default Contact;
