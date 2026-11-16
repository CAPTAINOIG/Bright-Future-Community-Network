import {
  CalendarDays,
  Clock3,
  DollarSign,
  MapPin,
  Target,
  UserRound,
  Users,
} from 'lucide-react';

const statusTone = {
  Ongoing: 'bg-primary-50 text-primary-700 ring-primary-200',
  Pending: 'bg-accent-50 text-accent-700 ring-accent-200',
  Completed: 'bg-gray-100 text-gray-600 ring-gray-200',
  Cancelled: 'bg-red-50 text-red-700 ring-red-200',
};

const pill = (tone) =>
  `inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset whitespace-nowrap ${
    statusTone[tone] || statusTone.Completed
  }`;

const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || amount === '') return '—';
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(Number(amount));
};

const Fact = ({ icon: Icon, label, value }) => (
  <div className="min-w-0">
    <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-gray-500">
      {Icon && <Icon size={13} className="text-gray-400" />}
      {label}
    </dt>
    <dd className="m-0 mt-1 break-words text-[15px] text-gray-900">{value || '—'}</dd>
  </div>
);

const SectionTitle = ({ children }) => (
  <h4 className="m-0 border-b border-gray-100 pb-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-gray-500">
    {children}
  </h4>
);

/**
 * Public programme detail content. The registration call-to-action is passed in
 * as `children` so the same layout serves both the detail modal and any future
 * full detail page.
 */
const PublicProgrammeDetails = ({ programme, children }) => {
  if (!programme) return null;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center gap-2">
        <span className={pill(programme.status)}>{programme.status || 'Pending'}</span>
        {programme.programmeType && (
          <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600 ring-1 ring-inset ring-gray-200">
            {programme.programmeType}
          </span>
        )}
      </header>

      <h2 className="m-0 font-serif text-2xl leading-snug text-gray-900 md:text-[1.75rem]">
        {programme.title}
      </h2>

      {programme.description && (
        <p className="m-0 whitespace-pre-line text-base leading-relaxed text-gray-600">
          {programme.description}
        </p>
      )}

      <section className="space-y-4">
        <SectionTitle>Schedule &amp; venue</SectionTitle>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Fact
            icon={CalendarDays}
            label="Starts"
            value={formatDate(programme.startDate)}
          />
          <Fact icon={CalendarDays} label="Ends" value={formatDate(programme.endDate)} />
          <Fact icon={Clock3} label="Duration" value={programme.duration} />
          <Fact icon={MapPin} label="Location" value={programme.location} />
        </dl>
      </section>

      <section className="space-y-4">
        <SectionTitle>Programme</SectionTitle>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Fact icon={UserRound} label="Coordinator" value={programme.coordinator} />
          <Fact
            icon={Users}
            label="Expected participants"
            value={(Number(programme.participant) || 0).toLocaleString()}
          />
          <Fact
            icon={DollarSign}
            label="Registration fee"
            value={
              Number(programme.registrationFee) === 0
                ? 'Free'
                : formatCurrency(programme.registrationFee)
            }
          />
          <Fact icon={Target} label="Beneficiaries" value={programme.beneficiary} />
        </dl>
      </section>

      {programme.objective && (
        <section className="space-y-3">
          <SectionTitle>Objective</SectionTitle>
          <p className="m-0 whitespace-pre-line text-[15px] leading-relaxed text-gray-700">
            {programme.objective}
          </p>
        </section>
      )}

      {children && <div className="border-t border-gray-100 pt-5">{children}</div>}
    </div>
  );
};

export default PublicProgrammeDetails;
