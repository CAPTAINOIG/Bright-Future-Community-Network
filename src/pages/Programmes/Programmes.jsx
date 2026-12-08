import { useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  Folder,
  GraduationCap,
  Heart,
  HeartHandshake,
  Lightbulb,
  MapPin,
  Users,
  Wrench,
} from 'lucide-react';
import { Spin } from 'antd';
import { Button, Drawer, Pagination, ScrollReveal, SectionHeader } from '../../components/ui';
import ProgrammeRegistrationForm, { ProgrammeRegistrationSuccess } from '../../components/forms/ProgrammeRegistrationForm';
import PublicProgrammeDetails from '../../components/programmes/PublicProgrammeDetails';
import { useGetPrograms } from '../../api/program';
import { useGetMyProgrammeRegistrations } from '../../api/programmeRegistration';
import { getRegistrationEmail } from '../../utils/registrationProfile';
import {
  findRegistrationForProgramme,
  formatRegistrationDate,
  isRegistrationOpen,
  registrationStatusTone,
  toRegistrationArray,
} from '../../utils/programmeRegistration';
import { Toaster } from 'sonner';

const PAGE_SIZE = 9;

const TYPE_META = {
  Seminar: { icon: BookOpen, gradient: 'from-sky-500 to-blue-600', badge: 'bg-sky-50 text-sky-700', ring: 'ring-sky-100' },
  Training: { icon: Lightbulb, gradient: 'from-primary-500 to-primary-700', badge: 'bg-primary-50 text-primary-700', ring: 'ring-primary-100' },
  Workshop: { icon: Wrench, gradient: 'from-accent-400 to-accent-600', badge: 'bg-accent-50 text-accent-700', ring: 'ring-accent-100' },
  Conference: { icon: Users, gradient: 'from-violet-500 to-purple-600', badge: 'bg-violet-50 text-violet-700', ring: 'ring-violet-100' },
  Outreach: { icon: Heart, gradient: 'from-rose-500 to-rose-600', badge: 'bg-rose-50 text-rose-700', ring: 'ring-rose-100' },
  'Community Engagement': { icon: HeartHandshake, gradient: 'from-teal-500 to-emerald-600', badge: 'bg-teal-50 text-teal-700', ring: 'ring-teal-100' },
  Mentorship: { icon: GraduationCap, gradient: 'from-indigo-500 to-indigo-700', badge: 'bg-indigo-50 text-indigo-700', ring: 'ring-indigo-100' },
  others: { icon: Folder, gradient: 'from-gray-500 to-gray-600', badge: 'bg-gray-50 text-gray-700', ring: 'ring-gray-100' },
};

const getTypeMeta = (type) => TYPE_META[type] || TYPE_META.others;

/* Programme status (Pending / Ongoing / Completed / Cancelled) pill tones. */
const PROGRAMME_STATUS_TONE = {
  Ongoing: 'bg-primary-50 text-primary-700 ring-primary-200',
  Pending: 'bg-accent-50 text-accent-700 ring-accent-200',
  Completed: 'bg-gray-100 text-gray-600 ring-gray-200',
  Cancelled: 'bg-red-50 text-red-700 ring-red-200',
};

const regStatusPill = {
  success: 'bg-primary-50 text-primary-700 ring-primary-200',
  warning: 'bg-accent-50 text-accent-700 ring-accent-200',
  danger: 'bg-red-50 text-red-700 ring-red-200',
  neutral: 'bg-gray-100 text-gray-600 ring-gray-200',
};

const registrationPill = (status) =>
  `inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${regStatusPill[registrationStatusTone(status)] || regStatusPill.neutral}`;

/** Registration call-to-action shown inside the public detail modal. */
const RegistrationCTA = ({ programme, registration, onRegister }) => {
  if (registration && registration.status !== 'Cancelled') {
    const reference = registration.registrationNumber ?? registration.reference;
    return (
      <div className="rounded-2xl border border-primary-200 bg-primary-50/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="m-0 text-sm font-semibold text-gray-900">You are already registered</p>
            <p className="m-0 mt-1 text-[13px] text-gray-600">
              Submitted {formatRegistrationDate(registration.createdAt)}
              {reference ? ` · Ref ${reference}` : ''}
            </p>
          </div>
          <span className={registrationPill(registration.status)}>
            {registration.status || 'Pending'}
          </span>
        </div>
        <div className="mt-4">
          <Button variant="secondary" size="md" fullWidth disabled icon={CheckCircle2}>
            Registered
          </Button>
        </div>
      </div>
    );
  }

  if (!isRegistrationOpen(programme)) {
    return (
      <p className="m-0 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 text-center text-sm text-gray-600">
        Registration is currently closed for this programme.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <Button variant="primary" size="lg" fullWidth onClick={onRegister}>
        Register for this Programme
      </Button>
      <p className="m-0 flex items-center justify-center gap-1.5 text-xs text-gray-500">
        <CalendarDays size={13} />
        {programme.location ? <><MapPin size={13} />{programme.location}</> : 'Registration is open'}
      </p>
    </div>
  );
};

const Programmes = () => {
  const [page, setPage] = useState(1);
  const [detailProgramme, setDetailProgramme] = useState(null);
  const [registrationProgramme, setRegistrationProgramme] = useState(null);
  const [successRegistration, setSuccessRegistration] = useState(null);
  const [successProgramme, setSuccessProgramme] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const email = getRegistrationEmail();
  const { data: response, isPending: programmesLoading, isError: programmesError } = useGetPrograms({
    page,
    limit: PAGE_SIZE,
  });
  const { data: myRegistrationsResponse } = useGetMyProgrammeRegistrations({ email });
  const myRegistrations = toRegistrationArray(myRegistrationsResponse);

  const pagination = response?.data?.pagination ?? {};
  const liveProgrammes = (response?.data?.programmes ?? [])
    .filter((programme) => programme.status !== 'Cancelled')
    .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
  const openProgrammes = liveProgrammes.filter((p) => isRegistrationOpen(p));

  const changePage = (nextPage) => {
    const totalPages = Number(pagination?.totalPages) || 1;
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    setPage(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const activeRegistration = findRegistrationForProgramme(myRegistrations, detailProgramme?._id);

  const openRegistration = (programme) => {
    setSubmitError('');
    setSuccessRegistration(null);
    setSuccessProgramme(null);
    setDetailProgramme(null);
    setRegistrationProgramme(programme);
  };

  const closeRegistration = () => {
    setRegistrationProgramme(null);
    setSuccessRegistration(null);
    setSuccessProgramme(null);
    setSubmitError('');
  };

  const handleRegistrationSuccess = (registration) => {
    setSuccessRegistration(registration || {});
    setSuccessProgramme(registrationProgramme);
  };

  return (
    <div>
      {/* Hero */}
      <Toaster position='top-right' />
      <section className="relative overflow-hidden bg-primary-900">
        <div className="absolute -right-40 -top-40 w-[520px] h-[520px] rounded-full bg-primary-700/50 blur-3xl" aria-hidden="true" />
        <div className="container-main relative py-20 md:py-28">
          <ScrollReveal className="max-w-[760px]">
            <span className="eyebrow text-accent-300 mb-6"><span className="h-px w-8 bg-accent-300" />What we do</span>
            <h1 className="font-serif text-4xl md:text-6xl text-white leading-[1.05] mb-6">Our programmes</h1>
            <p className="text-lg text-white/70 leading-relaxed max-w-[620px] m-0">Structured initiatives designed to address community needs and create lasting impact.</p>
          </ScrollReveal>
        </div>
      </section>

      <section id="open-programmes" className="bg-gray-50 py-16 md:py-20 scroll-mt-24">
        <div className="container-main">
          <ScrollReveal>
            <SectionHeader
              align="left"
              label="Take part"
              title={openProgrammes.length > 0 ? 'Open for registration' : 'Programmes'}
              subtitle="Register to attend a scheduled programme. Registration and attendance are tracked separately."
            />
          </ScrollReveal>
          {programmesLoading ? (
            <div className="flex justify-center py-10" role="status" aria-label="Loading programmes">
              <Spin />
            </div>
          ) : programmesError ? (
            <p className="m-0 rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700" role="alert">
              Programmes could not be loaded. Please try again later.
            </p>
          ) : liveProgrammes.length === 0 ? (
            <p className="m-0 rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-600">
              There are no scheduled programmes right now. Please check back soon.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {liveProgrammes.map((programme) => {
                const existing = findRegistrationForProgramme(myRegistrations, programme._id);
                const open = isRegistrationOpen(programme);
                const typeMeta = getTypeMeta(programme.programmeType);
                const TypeIcon = typeMeta.icon;
                const statusTone = PROGRAMME_STATUS_TONE[programme.status] || PROGRAMME_STATUS_TONE.Pending;
                const fee = Number(programme.registrationFee);
                const startDate = programme.startDate ? new Date(programme.startDate) : null;
                const endDate = programme.endDate ? new Date(programme.endDate) : null;
                const fmt = (d) => d ? d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) : '—';
                return (
                  <article
                    key={programme._id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-[var(--shadow-lift)]"
                  >
                    {/* Gradient header strip with type icon */}
                    <div className={`relative h-20 bg-gradient-to-br ${typeMeta.gradient} overflow-hidden`}>
                      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" aria-hidden="true" />
                      <div className="absolute -bottom-8 -left-4 h-20 w-20 rounded-full bg-white/10" aria-hidden="true" />
                      <div className="relative flex h-full items-center justify-between px-5">
                        <div className="flex items-center gap-3">
                          <span className={`grid h-11 w-11 place-items-center rounded-xl bg-white/95 text-gray-800 shadow-sm ring-1 ${typeMeta.ring}`}>
                            <TypeIcon size={20} strokeWidth={2} />
                          </span>
                          <div>
                            <p className="m-0 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
                              {programme.programmeType || 'Programme'}
                            </p>
                          </div>
                        </div>
                        {existing && existing.status !== 'Cancelled' ? (
                          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-primary-700 shadow-sm">
                            Registered
                          </span>
                        ) : open ? (
                          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-primary-700 shadow-sm">
                            Open
                          </span>
                        ) : (
                          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-gray-500 shadow-sm">
                            Closed
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Body */}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <h3 className="m-0 font-serif text-lg leading-snug text-gray-900 line-clamp-2">
                          {programme.title}
                        </h3>
                        <span
                          className={`shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${statusTone}`}
                        >
                          {programme.status || 'Pending'}
                        </span>
                      </div>

                      <p className="mb-5 line-clamp-3 text-[13px] leading-relaxed text-gray-600">
                        {programme.description}
                      </p>

                      {/* Metadata grid */}
                      <dl className="mb-5 mt-auto grid grid-cols-2 gap-x-3 gap-y-2.5 text-[12px] text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <CalendarDays size={13} className="shrink-0 text-gray-400" />
                          <span className="truncate">
                            {fmt(startDate)} – {fmt(endDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users size={13} className="shrink-0 text-gray-400" />
                          <span className="truncate">
                            {(Number(programme.participant) || 0).toLocaleString()} participants
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin size={13} className="shrink-0 text-gray-400" />
                          <span className="truncate">{programme.location || 'TBA'}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <DollarSign size={13} className="shrink-0 text-gray-400" />
                          <span className="truncate">
                            {!Number.isFinite(fee) ? 'Free' : fee === 0 ? 'Free' : `₦${fee.toLocaleString()}`}
                          </span>
                        </div>
                      </dl>

                      {existing && existing.status !== 'Cancelled' && (
                        <span className={`mb-3 inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${registrationPill(existing.status)}`}>
                          {existing.status}
                        </span>
                      )}

                      {/* Actions */}
                      <div className="flex flex-col gap-2 border-t border-gray-100 pt-4 sm:flex-row">
                        <div className="sm:flex-1">
                          <Button variant="secondary" onClick={() => setDetailProgramme(programme)} fullWidth>
                            View details
                          </Button>
                        </div>
                        {existing && existing.status !== 'Cancelled' ? (
                          <div className="sm:flex-1">
                            <Button variant="primary" fullWidth disabled icon={CheckCircle2}>
                              Registered
                            </Button>
                          </div>
                        ) : open ? (
                          <div className="sm:flex-1">
                            <Button variant="primary" onClick={() => openRegistration(programme)} fullWidth>
                              Register
                            </Button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <Pagination
            page={page}
            pagination={pagination}
            onPageChange={changePage}
            loading={programmesLoading}
            label="programmes"
            ariaLabel="Programmes pagination"
            className="mt-12 border-t border-gray-200 pt-8"
          />
        </div>
      </section>

      <Drawer
        isOpen={Boolean(detailProgramme)}
        onClose={() => setDetailProgramme(null)}
        title="Programme details"
        subtitle={detailProgramme?.title || 'Programme overview'}
        position="right"
        width={760}
        destroyOnClose
      >
        {detailProgramme && (
          <PublicProgrammeDetails programme={detailProgramme}>
            <RegistrationCTA
              programme={detailProgramme}
              registration={activeRegistration}
              onRegister={() => openRegistration(detailProgramme)}
            />
          </PublicProgrammeDetails>
        )}
      </Drawer>

      {/* Registration drawer */}
      <Drawer
        isOpen={Boolean(registrationProgramme)}
        onClose={closeRegistration}
        title={
          successRegistration
            ? 'Registration submitted'
            : registrationProgramme
              ? `Register: ${registrationProgramme.title}`
              : 'Register'
        }
        subtitle={
          successRegistration
            ? 'Your registration has been received'
            : registrationProgramme
              ? 'Fill in your details to register'
              : ''
        }
        position="right"
        width={640}
        destroyOnClose
      >
        {successRegistration ? (
          <ProgrammeRegistrationSuccess
            registration={successRegistration}
            programme={successProgramme}
            onClose={closeRegistration}
          />
        ) : (
          registrationProgramme && (
            <>
              {submitError && (
                <p className="m-0 mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
                  {submitError}
                </p>
              )}
              <ProgrammeRegistrationForm
                programme={registrationProgramme}
                onSuccess={handleRegistrationSuccess}
                onError={(error) => {
                  setSubmitError(
                    error?.response?.data?.message ||
                      'We could not submit your registration. Please check your details and try again.',
                  );
                }}
              />
            </>
          )
        )}
      </Drawer>
    </div>
  );
}


export default Programmes;
