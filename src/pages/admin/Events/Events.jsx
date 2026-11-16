import { useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  MapPinIcon,
  CalendarDaysIcon as CalendarIconOutline,
  TicketIcon,
} from '@heroicons/react/24/outline';
import { Drawer, ConfirmDialog, toast } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { motion } from 'framer-motion';
import { Button, Input, Progress, Select, Tooltip } from 'antd';
import { CalendarClock as CalendarClockIcon, CalendarDays as CalendarDaysIcon, Radio as RadioIcon, Ticket as TicketIconLucide } from 'lucide-react';
import { PageIntro, StatCard, pillClass, ViewToggle } from '../components/AdminUI';
import { MoreFiltersDrawer } from '../components/MoreFiltersDrawer';
import EventForm from '../../../components/forms/EventForm';
import EventDetails from './EventDetails';

const events = [
  { id: 1, title: 'Annual Youth Leadership Summit', category: 'Training', date: '2026-02-15', time: '09:00', venue: 'BFCN Community Hall', city: 'Abuja', capacity: 300, registrations: 189, cost: 0, status: 'Upcoming' },
  { id: 2, title: 'Free Medical Outreach', category: 'Outreach', date: '2025-12-10', time: '08:00', venue: 'Lagos Mainland Stadium', city: 'Lagos', capacity: 500, registrations: 520, cost: 0, status: 'Ongoing' },
  { id: 3, title: 'Community Town Hall Meeting', category: 'Meeting', date: '2025-11-25', time: '17:00', venue: 'Port Harcourt Civic Center', city: 'Port Harcourt', capacity: 250, registrations: 198, cost: 0, status: 'Completed' },
  { id: 4, title: 'Womens Day Celebration', category: 'Celebration', date: '2026-03-08', time: '12:00', venue: 'Sheraton Hotel', city: 'Abuja', capacity: 400, registrations: 112, cost: 5000, status: 'Upcoming' },
  { id: 5, title: 'Fundraising Gala Dinner', category: 'Fundraiser', date: '2026-01-31', time: '18:00', venue: 'Eko Hotels & Suites', city: 'Lagos', capacity: 600, registrations: 245, cost: 50000, status: 'Upcoming' },
];

const getStatusBadge = (status) => {
  const map = {
    Upcoming: { className: 'bg-accent-50 text-accent-700 ring-accent-200' },
    Ongoing: { className: 'bg-primary-50 text-primary-700 ring-primary-200' },
    Completed: { className: 'bg-gray-100 text-gray-600 ring-gray-200' },
    Cancelled: { className: 'bg-red-50 text-red-700 ring-red-200' },
  };
  return `inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full ring-1 ring-inset whitespace-nowrap ${map[status]?.className ?? 'bg-gray-100 text-gray-600 ring-gray-200'}`;
};

const statusToneMap = {
  Upcoming: 'accent',
  Ongoing: 'success',
  Completed: 'neutral',
  Cancelled: 'danger',
};

export default function EventManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showEventDrawer, setShowEventDrawer] = useState(false);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [moreFilters, setMoreFilters] = useState({ city: undefined });

  const cityOptions = useMemo(() => [...new Set(events.map((e) => e.city).filter(Boolean))].sort(), []);

  const filteredEvents = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return events.filter((e) => {
      const matchesSearch =
        !term ||
        e.title.toLowerCase().includes(term) ||
        e.venue.toLowerCase().includes(term) ||
        e.city.toLowerCase().includes(term);
      const matchesCategory = categoryFilter === 'All' || e.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || e.status === statusFilter;
      const matchesCity = !moreFilters.city || e.city === moreFilters.city;
      return matchesSearch && matchesCategory && matchesStatus && matchesCity;
    });
  }, [searchTerm, categoryFilter, statusFilter, moreFilters]);

  const totalEvents = events.length;
  const upcomingCount = events.filter((e) => e.status === 'Upcoming').length;
  const ongoingCount = events.filter((e) => e.status === 'Ongoing').length;
  const totalRegistrations = events.reduce((sum, e) => sum + e.registrations, 0);

  const activeFilterCount = [moreFilters.city !== undefined].filter(Boolean).length;

  const openAddEvent = () => {
    setSelectedEvent(null);
    setShowEventDrawer(true);
  };

  const handleEdit = (event) => {
    setSelectedEvent(event);
    setShowDetailsDrawer(false);
    setShowEventDrawer(true);
  };

  const handleViewDetails = (event) => {
    setSelectedEvent(event);
    setShowDetailsDrawer(true);
  };

  const closeDetailsDrawer = () => {
    setShowDetailsDrawer(false);
    setTimeout(() => setSelectedEvent(null), 300);
  };

  const closeEventDrawer = () => {
    setShowEventDrawer(false);
    setTimeout(() => setSelectedEvent(null), 300);
  };

  const handleFormSubmitted = () => {
    closeEventDrawer();
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      toast.success('Event deleted successfully!');
      setShowDeleteDialog(false);
      setSelectedEvent(null);
    } catch {
      toast.error('Failed to delete event.');
    } finally {
      setIsDeleting(false);
    }
  };

  const eventActions = (event) => [
    { label: 'View details', icon: EyeIcon, onClick: () => toast.info(`Viewing ${event.title}`) },
    { label: 'Edit event', icon: PencilIcon, onClick: () => handleEdit(event) },
    {
      label: 'Delete event',
      icon: TrashIcon,
      onClick: () => {
        setSelectedEvent(event);
        setShowDeleteDialog(true);
      },
    },
  ];

  const ActionMenu = ({ event }) => (
    <div className="flex items-center gap-0.5">
      {eventActions(event).map((action, idx) => (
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
      <PageIntro
        title="Event management"
        description="Manage BFCN events and registrations"
        actions={
          <Button type="primary" size="large" icon={<PlusIcon className="h-5 w-5" />} onClick={openAddEvent}>
            New event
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
          { label: 'Total events', value: totalEvents, change: 'Scheduled', icon: CalendarDaysIcon },
          { label: 'Ongoing', value: ongoingCount, change: 'Live now', icon: RadioIcon },
          { label: 'Upcoming', value: upcomingCount, change: 'Next up', icon: CalendarClockIcon, tone: 'accent' },
          { label: 'Registrations', value: totalRegistrations.toLocaleString(), change: 'Total signups', icon: TicketIconLucide, tone: 'accent' },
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
            placeholder="Search events by title, venue, or city..."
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
              options={['All', 'Community', 'Training', 'Workshop', 'Meeting', 'Celebration', 'Fundraiser', 'Outreach'].map((option) => ({ value: option, label: option === 'All' ? 'All categories' : option }))}
            />
            <Select
              size="large"
              value={statusFilter}
              onChange={setStatusFilter}
              className="min-w-44"
              aria-label="Statuses"
              options={['All', 'Upcoming', 'Ongoing', 'Completed', 'Cancelled'].map((option) => ({ value: option, label: option === 'All' ? 'All statuses' : option }))}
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
              onClick={() => toast.success('Events exported as CSV')}
            >
              Export
            </Button>
          </div>
        </div>
      </motion.div>

      {viewMode === 'list' ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <SimpleTable
            data={filteredEvents}
            keyField="id"
            emptyTitle="No events found"
            emptyDescription="Try adjusting your search or filter criteria."
            columns={[
              {
                accessorKey: 'title',
                header: 'Event',
                cell: (info) => {
                  const e = info.row?.original;
                  return (
                    <div>
                      <p className="m-0 font-semibold text-gray-900">{e?.title}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className={pillClass('neutral')}>{e?.category}</span>
                        <p className="m-0 text-xs text-gray-500">
                          {new Date(e?.date).toLocaleDateString()} · {e?.time}
                        </p>
                      </div>
                    </div>
                  );
                },
              },
              {
                accessorKey: 'venue',
                header: 'Location',
                cell: (info) => {
                  const e = info.row?.original;
                  return <div><p className="m-0 text-[13px] text-gray-700">{e?.venue}</p><p className="m-0 text-xs text-gray-500">{e?.city}</p></div>;
                }
              },
              {
                accessorKey: 'registrations',
                header: 'Registrations',
                cell: (info) => {
                  const e = info.row?.original;
                  const pct = Math.round((e?.registrations / Math.max(e?.capacity || 1, 1)) * 100);
                  const color = pct >= 90 ? 'red' : pct >= 60 ? 'orange' : 'green';
                  return (
                    <div>
                      <div className="mb-1 flex min-w-[140px] items-center justify-between gap-3 text-xs">
                        <span className="tabular-nums text-gray-500">{e?.registrations} / {e?.capacity}</span>
                        <span className={`font-semibold tabular-nums ${color === 'red' ? 'text-red-600' : color === 'orange' ? 'text-accent-600' : 'text-primary-700'}`}>{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-primary-100">
                        <div
                          className={`h-full rounded-full ${pct >= 90 ? 'bg-red-500' : pct >= 60 ? 'bg-accent-300' : 'bg-primary-600'}`}
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                },
              },
              {
                accessorKey: 'cost',
                header: 'Cost',
                cell: (info) => {
                  const e = info.row?.original;
                  return e?.cost === 0 ? <span className={pillClass('success')}>Free</span> : `₦${e?.cost.toLocaleString()}`;
                }
              },
              {
                accessorKey: 'status',
                header: 'Status',
                cell: (info) => <span className={getStatusBadge(info.row?.original?.status)}>{info.row?.original?.status}</span>
              },
              {
                id: 'actions',
                header: 'Actions',
                cell: (info) => <ActionMenu event={info.row?.original} />,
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
          {filteredEvents.length === 0 && (
            <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-12 text-center">
              <p className="m-0 font-semibold text-gray-900">No events found</p>
              <p className="m-0 mt-1 text-sm text-gray-500">Try adjusting your search or filter criteria.</p>
            </div>
          )}
          {filteredEvents.map((e) => {
            const pct = Math.round((e.registrations / Math.max(e.capacity, 1)) * 100);
            const pctColor = pct >= 90 ? 'bg-red-500' : pct >= 60 ? 'bg-accent-300' : 'bg-primary-600';
            return (
              <article
                key={e.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-transform hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3 p-5 pb-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span className={getStatusBadge(e.status)}>{e.status}</span>
                      <span className={pillClass('neutral')}>{e.category}</span>
                    </div>
                    <h3 className="m-0 text-[15px] font-semibold leading-snug text-gray-900 line-clamp-2">{e.title}</h3>
                  </div>
                </div>

                <div className="flex flex-col gap-2 px-5 pb-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                    {e.venue}, {e.city}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarIconOutline className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                    {new Date(e.date).toLocaleDateString()} · {e.time}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <TicketIcon className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                    {e.cost === 0 ? <span className={pillClass('success')}>Free</span> : `₦${e.cost.toLocaleString()}`}
                  </span>
                </div>

                <div className="px-5 pb-4">
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="text-gray-500">Registrations</span>
                    <span className="font-semibold tabular-nums text-gray-700">{e.registrations} / {e.capacity}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div className={`h-full rounded-full ${pctColor}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-end gap-0.5 border-t border-gray-100 px-4 py-3">
                  <Tooltip title="View details">
                    <Button type="text" size="small" icon={<EyeIcon className="h-4 w-4" />} onClick={() => toast.info(`Viewing ${e.title}`)} />
                  </Tooltip>
                  <Tooltip title="Edit event">
                    <Button type="text" size="small" icon={<PencilIcon className="h-4 w-4" />} onClick={() => handleEdit(e)} />
                  </Tooltip>
                  <Tooltip title="Delete event">
                    <Button type="text" size="small" danger icon={<TrashIcon className="h-4 w-4" />} onClick={() => { setSelectedEvent(e); setShowDeleteDialog(true); }} />
                  </Tooltip>
                </div>
              </article>
            );
          })}
        </motion.div>
      )}

      <Drawer
        isOpen={showEventDrawer}
        onClose={closeEventDrawer}
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">
              {selectedEvent ? 'Edit event' : 'Create new event'}
            </h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              {selectedEvent ? 'Update event details' : 'Schedule a new BFCN community event'}
            </p>
          </div>
        }
        position="right"
        width={720}
      >
        <EventForm
          event={selectedEvent}
          onClose={closeEventDrawer}
          onSubmitted={handleFormSubmitted}
        />
      </Drawer>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedEvent(null);
        }}
        onConfirm={handleDelete}
        title="Delete event"
        message={`Are you sure you want to delete "${selectedEvent?.title}"? All registrations and attendee records will be removed. This action cannot be undone.`}
        type="danger"
        confirmText="Delete"
        loading={isDeleting}
      />

      <MoreFiltersDrawer
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={[
          {
            key: 'city',
            label: 'City',
            placeholder: 'All cities',
            options: cityOptions,
            description: 'Filter events by city',
          },
        ]}
        filterValues={{ city: moreFilters.city ?? 'All' }}
        onFilterChange={(key, value) =>
          setMoreFilters((prev) => ({ ...prev, [key]: value === 'All' ? undefined : value }))
        }
        onReset={() => setMoreFilters({ city: undefined })}
        title="Event Filters"
        subtitle="Refine your event search with additional filters"
        activeFilterCount={activeFilterCount}
        resultCount={filteredEvents.length}
        resultLabel="events"
      />
    </div>
  );
}
