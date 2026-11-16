import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Hourglass,
  MapPin,
  RefreshCw,
  Ticket,
  Users,
  XCircle,
} from 'lucide-react';
import { Modal, Spin } from 'antd';
import { Button, ConfirmDialog, EmptyState } from '../../components/ui';
import { useCancelProgrammeRegistration, useGetMyProgrammeRegistrations } from '../../api/programmeRegistration';
import { getRegistrationEmail, getRegistrationProfile } from '../../utils/registrationProfile';
import {
  canCancelRegistration,
  formatRegistrationDate,
  formatRegistrationDateTime,
  getRegistrationAttendanceStatus,
  getRegistrationProgramme,
  getRegistrationProgrammeTitle,
  registrationStatusTone,
  toRegistrationArray,
} from '../../utils/programmeRegistration';

const toneClass = {
  success: 'bg-primary-50 text-primary-700 ring-primary-200',
  warning: 'bg-accent-50 text-accent-700 ring-accent-200',
  danger: 'bg-red-50 text-red-700 ring-red-200',
  neutral: 'bg-gray-100 text-gray-600 ring-gray-200',
};

const statusPill = (status) =>
  `inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
    toneClass[registrationStatusTone(status)] || toneClass.neutral
  }`;

const SummaryCard = ({ label, value, icon: Icon, tone = 'primary' }) => {
  const chip = {
    primary: 'bg-primary-50 text-primary-700',
    accent: 'bg-accent-50 text-accent-700',
    neutral: 'bg-gray-100 text-gray-600',
    danger: 'bg-red-50 text-red-700',
  };
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="m-0 text-[13px] font-medium text-gray-500">{label}</p>
        {Icon && (
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${chip[tone] || chip.primary}`}>
            <Icon size={18} strokeWidth={1.9} />
          </span>
        )}
      </div>
      <p className="mt-2 mb-0 text-[28px] font-semibold leading-none tracking-tight tabular-nums text-gray-900">
        {value}
      </p>
    </div>
  );
};

const DetailRow = ({ label, value }) => (
  <div className="min-w-0">
    <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">{label}</dt>
    <dd className="m-0 mt-1 break-words text-[15px] text-gray-900">{value || '—'}</dd>
  </div>
);

const RegistrationDetails = ({ registration }) => {
  const programme = getRegistrationProgramme(registration);
  const attendance = getRegistrationAttendanceStatus(registration);
  return (
    <div className="space-y-6 py-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className={statusPill(registration?.status)}>{registration?.status || 'Pending'}</span>
        {registration?.registrationNumber && (
          <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600 ring-1 ring-inset ring-gray-200">
            <Ticket size={12} /> {registration.registrationNumber}
          </span>
        )}
      </div>

      <section className="space-y-3">
        <h4 className="m-0 border-b border-gray-100 pb-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-gray-500">
          Programme
        </h4>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailRow label="Programme" value={getRegistrationProgrammeTitle(registration)} />
          <DetailRow label="Programme date" value={formatRegistrationDate(programme?.startDate)} />
          <DetailRow label="Location" value={programme?.location} />
          <DetailRow label="Coordinator" value={programme?.coordinator} />
          <DetailRow label="Attendance" value={attendance || 'Not marked'} />
          <DetailRow label="Registered on" value={formatRegistrationDateTime(registration?.createdAt)} />
        </dl>
      </section>

      <section className="space-y-3">
        <h4 className="m-0 border-b border-gray-100 pb-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-gray-500">
          Your submitted information
        </h4>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailRow label="Full name" value={registration?.fullName} />
          <DetailRow label="Email" value={registration?.email} />
          <DetailRow label="Phone" value={registration?.phone} />
          <DetailRow label="Gender" value={registration?.gender} />
          <DetailRow label="Age range" value={registration?.ageRange} />
          <DetailRow label="Community" value={registration?.community} />
        </dl>
      </section>

      {registration?.motivation && (
        <section className="space-y-2">
          <h4 className="m-0 border-b border-gray-100 pb-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-gray-500">
            Why you want to participate
          </h4>
          <p className="m-0 whitespace-pre-line text-[15px] leading-relaxed text-gray-700">
            {registration.motivation}
          </p>
        </section>
      )}

      {registration?.additionalAnswers && (
        <section className="space-y-2">
          <h4 className="m-0 border-b border-gray-100 pb-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-gray-500">
            Additional information
          </h4>
          <p className="m-0 whitespace-pre-line text-[15px] leading-relaxed text-gray-700">
            {registration.additionalAnswers}
          </p>
        </section>
      )}

      {registration?.adminRemarks && (
        <section className="space-y-2">
          <h4 className="m-0 border-b border-gray-100 pb-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-gray-500">
            Remarks from BFCN
          </h4>
          <p className="m-0 whitespace-pre-line text-[15px] leading-relaxed text-gray-700">
            {registration.adminRemarks}
          </p>
        </section>
      )}
    </div>
  );
};

const MyProgrammes = () => {
  const profile = getRegistrationProfile();
  const email = getRegistrationEmail();

  const { data: response, isPending, isError, refetch, isFetching } = useGetMyProgrammeRegistrations({ email });
  console.log(response)
  const { mutateAsync: cancelRegistration, isPending: isCancelling } = useCancelProgrammeRegistration();

  const [selected, setSelected] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelError, setCancelError] = useState('');

  const registrations = useMemo(() => toRegistrationArray(response), [response]);

  const stats = useMemo(() => {
    const total = registrations.length;
    const pending = registrations.filter((r) => r?.status === 'Pending').length;
    const approved = registrations.filter((r) => r?.status === 'Approved').length;
    const completed = registrations.filter(
      (r) => getRegistrationProgramme(r)?.status === 'Completed',
    ).length;
    return { total, pending, approved, completed };
  }, [registrations]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget?._id) return;
    setCancelError('');
    try {
      await cancelRegistration(cancelTarget._id);
      setCancelTarget(null);
      setSelected(null);
    } catch (error) {
      setCancelError(error?.response?.data?.message || 'We could not cancel this registration. Please try again.');
      setCancelTarget(null);
    }
  };

  return (
    <div>
      <section className="bg-primary-900">
        <div className="container-main py-16 md:py-20">
          <span className="eyebrow text-accent-300 mb-5"><span className="h-px w-8 bg-accent-300" />Your participation</span>
          <h1 className="font-serif text-4xl md:text-5xl text-white leading-[1.08] mb-4">My Programmes</h1>
          <p className="max-w-[620px] text-lg text-white/70 leading-relaxed m-0">
            Track the programmes you have registered for, review your registration status and manage
            your participation.
          </p>
        </div>
      </section>

      <section className="bg-gray-50 py-12 md:py-16">
        <div className="container-main space-y-6">
          {!email ? (
            <EmptyState
              icon={ClipboardList}
              title="No registrations to show yet"
              description="Register for a programme and your registrations will appear here. Your details are remembered on this device."
              actionLabel="Browse programmes"
              actionTo="/programmes"
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard label="Programmes registered" value={stats.total} icon={ClipboardList} />
                <SummaryCard label="Pending" value={stats.pending} icon={Hourglass} tone="accent" />
                <SummaryCard label="Approved" value={stats.approved} icon={CheckCircle2} />
                <SummaryCard label="Completed" value={stats.completed} icon={CheckCircle2} tone="neutral" />
              </div>

              {cancelError && (
                <p className="m-0 rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700" role="alert">
                  {cancelError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="m-0 text-[11px] font-bold uppercase tracking-[0.14em] text-accent-600">
                    {profile?.fullName ? `Signed in as ${profile.fullName}` : 'Your registrations'}
                  </p>
                  <h2 className="mt-2 mb-0 font-serif text-[1.75rem] leading-tight text-gray-900">
                    Registered programmes
                  </h2>
                </div>
                <Button
                  variant="secondary"
                  size="md"
                  icon={RefreshCw}
                  loading={isFetching}
                  onClick={() => refetch()}
                >
                  Refresh
                </Button>
              </div>

              {isPending ? (
                <div className="flex justify-center py-16" role="status" aria-label="Loading registrations">
                  <Spin />
                </div>
              ) : isError ? (
                <p className="m-0 rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700" role="alert">
                  Your registrations could not be loaded. Please try again later.
                </p>
              ) : registrations.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No registrations found"
                  description="You have not registered for any programme yet. Browse upcoming programmes to get started."
                  actionLabel="Browse programmes"
                  actionTo="/programmes"
                />
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {registrations.map((registration) => {
                    const programme = getRegistrationProgramme(registration);
                    const attendance = getRegistrationAttendanceStatus(registration);
                    return (
                      <article
                        key={registration._id}
                        className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 transition-shadow hover:shadow-[var(--shadow-lift)]"
                      >
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                          <span className={statusPill(registration.status)}>{registration.status || 'Pending'}</span>
                          {attendance && (
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                                attendance === 'Present' ? toneClass.success : toneClass.danger
                              }`}
                            >
                              {attendance}
                            </span>
                          )}
                        </div>

                        <h3 className="m-0 font-serif text-xl leading-snug text-gray-900">
                          {getRegistrationProgrammeTitle(registration)}
                        </h3>

                        {registration.registrationNumber && (
                          <p className="m-0 mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary-700">
                            <Ticket size={14} /> {registration.registrationNumber}
                          </p>
                        )}

                        <dl className="mb-5 mt-4 space-y-2 text-sm text-gray-600">
                          <div className="flex items-center justify-between gap-3">
                            <dt className="inline-flex items-center gap-1.5"><CalendarDays size={13} className="text-gray-400" />Programme date</dt>
                            <dd className="m-0 text-right">{formatRegistrationDate(programme?.startDate)}</dd>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <dt className="inline-flex items-center gap-1.5"><MapPin size={13} className="text-gray-400" />Location</dt>
                            <dd className="m-0 max-w-[55%] truncate text-right">{programme?.location || '—'}</dd>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <dt className="inline-flex items-center gap-1.5"><Clock3 size={13} className="text-gray-400" />Registered</dt>
                            <dd className="m-0 text-right">{formatRegistrationDate(registration.createdAt)}</dd>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <dt className="inline-flex items-center gap-1.5"><Users size={13} className="text-gray-400" />Attendance</dt>
                            <dd className="m-0 text-right">{attendance || 'Not marked'}</dd>
                          </div>
                        </dl>

                        <div className="mt-auto flex flex-col gap-2">
                          <Button variant="primary" size="md" fullWidth onClick={() => setSelected(registration)}>
                            View registration details
                          </Button>
                          {canCancelRegistration(registration) && (
                            <Button
                              variant="secondary"
                              size="md"
                              fullWidth
                              icon={XCircle}
                              onClick={() => setCancelTarget(registration)}
                            >
                              Cancel registration
                            </Button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              <p className="m-0 text-center text-sm text-gray-500">
                Something missing? <Link to="/programmes" className="font-semibold text-primary-700">Browse all programmes</Link>
              </p>
            </>
          )}
        </div>
      </section>

      <Modal
        open={Boolean(selected)}
        onCancel={() => setSelected(null)}
        footer={null}
        width={720}
        title={<span className="font-serif text-xl text-gray-900">Registration details</span>}
        destroyOnClose
      >
        {selected && (
          <>
            <RegistrationDetails registration={selected} />
            {canCancelRegistration(selected) && (
              <div className="mt-6 border-t border-gray-100 pt-5">
                <Button
                  variant="secondary"
                  size="md"
                  icon={XCircle}
                  onClick={() => setCancelTarget(selected)}
                >
                  Cancel this registration
                </Button>
              </div>
            )}
          </>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel registration"
        message={`Are you sure you want to cancel your registration for "${
          getRegistrationProgrammeTitle(cancelTarget) || 'this programme'
        }"? You can register again while registration is open.`}
        type="danger"
        confirmText="Cancel registration"
        cancelText="Keep registration"
        loading={isCancelling}
      />
    </div>
  );
};

export default MyProgrammes;
