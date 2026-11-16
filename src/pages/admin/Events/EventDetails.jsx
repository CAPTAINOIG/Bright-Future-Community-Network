import {
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  Pencil,
  Users,
  X,
} from 'lucide-react';
import { Button } from '../../../components/ui';
import { DetailItem, SectionLabel, pillClass } from '../components/AdminUI';

const getStatusTone = (status) => {
  const map = { Upcoming: 'accent', Ongoing: 'success', Completed: 'neutral', Cancelled: 'danger' };
  return map[status] || 'neutral';
};

const EventDetails = ({ event, onEdit, onClose }) => {
  if (!event) return null;

  const pct = Math.round((event.registrations / Math.max(event.capacity || 1, 1)) * 100);
  const pctColor = pct >= 90 ? 'bg-red-500' : pct >= 60 ? 'bg-accent-300' : 'bg-primary-600';

  return (
    <div className="space-y-6">
      <div className="rounded-[20px] border border-gray-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className={pillClass(getStatusTone(event.status))}>{event.status}</span>
          <span className={pillClass('neutral')}>{event.category}</span>
        </div>
        <h3 className="m-0 font-serif text-xl leading-snug text-gray-900">{event.title}</h3>
        {event.description && (
          <p className="m-0 mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-600">
            {event.description}
          </p>
        )}
      </div>

      <section className="space-y-4">
        <SectionLabel>Event details</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem
            label="Date"
            value={event.date ? new Date(event.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
            icon={Calendar}
          />
          <DetailItem label="Time" value={event.time || '—'} icon={Clock} />
          <DetailItem label="Venue" value={event.venue} icon={MapPin} />
          <DetailItem label="City" value={event.city} icon={MapPin} />
          <DetailItem label="Capacity" value={event.capacity?.toLocaleString()} icon={Users} />
          <DetailItem
            label="Cost"
            value={event.cost === 0 ? 'Free' : `₦${event.cost?.toLocaleString()}`}
            icon={DollarSign}
          />
        </dl>
      </section>

      <section className="space-y-3">
        <SectionLabel>Registrations</SectionLabel>
        <div>
          <div className="mb-2 flex items-center justify-between gap-2 text-sm">
            <span className="text-gray-500">
              {event.registrations?.toLocaleString()} of {event.capacity?.toLocaleString()} spots filled
            </span>
            <span className={`font-semibold tabular-nums ${pct >= 90 ? 'text-red-600' : pct >= 60 ? 'text-accent-600' : 'text-primary-700'}`}>
              {pct}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div className={`h-full rounded-full ${pctColor}`} style={{ width: `${Math.min(pct, 100)}%` }} />
          </div>
        </div>
      </section>

      {event.registrationLink && (
        <section className="space-y-2">
          <SectionLabel>Registration link</SectionLabel>
          <a
            href={event.registrationLink}
            target="_blank"
            rel="noopener noreferrer"
            className="block truncate text-sm text-primary-600 underline hover:text-primary-700"
          >
            {event.registrationLink}
          </a>
        </section>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row">
        <Button type="button" variant="outline" size="lg" onClick={onClose} icon={X} fullWidth>
          Close
        </Button>
        <Button type="button" variant="primary" size="lg" icon={Pencil} onClick={onEdit} fullWidth>
          Edit event
        </Button>
      </div>
    </div>
  );
};

export default EventDetails;
