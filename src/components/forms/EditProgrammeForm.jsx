import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Calendar, DollarSign, HeartHandshake, MapPin, Save, Target, Users, X } from 'lucide-react';
import { Button } from '../ui';
import { toast } from 'sonner';
import { useUpdateProgram } from '../../api/program';

const programmeTypeOptions = [
  'Seminar',
  'Training',
  'Workshop',
  'Conference',
  'Outreach',
  'Community Engagement',
  'Mentorship',
  'others',
];

const statusOptions = ['Pending', 'Ongoing', 'Completed', 'Cancelled'];

const toDateInput = (value) => (value ? String(value).slice(0, 10) : '');

const getDefaultValues = (programme) => ({
  title: programme?.title ?? '',
  description: programme?.description ?? '',
  programmeType: programme?.programmeType ?? 'Training',
  duration: programme?.duration ?? '',
  startDate: toDateInput(programme?.startDate) || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  endDate: toDateInput(programme?.endDate) || new Date(Date.now() + 35 * 86400000).toISOString().slice(0, 10),
  participant: programme?.participant ?? '',
  registrationFee: programme?.registrationFee ?? '',
  location: programme?.location ?? '',
  coordinator: programme?.coordinator ?? '',
  beneficiary: programme?.beneficiary ?? 'Entire communities across Oyo State.',
  objective: programme?.objective ?? '',
  status: programme?.status ?? 'Pending',
});

const labelClass = 'block text-sm font-semibold text-gray-800 mb-2';
const errorClass = 'mt-1.5 block text-[13px] text-red-600';
const Req = () => <span className="ml-0.5 text-red-600" aria-hidden="true">*</span>;

const inputClass = (field) =>
  `w-full h-12 px-4 rounded-xl border ${
    field ? 'border-red-400' : 'border-gray-300'
  } bg-white text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 focus:shadow-[0_0_0_4px_rgba(23,96,63,0.12)] transition`;

const textareaClass = (field) =>
  `w-full min-h-[110px] px-4 py-3 rounded-xl border ${
    field ? 'border-red-400' : 'border-gray-300'
  } bg-white text-[15px] leading-relaxed text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 focus:shadow-[0_0_0_4px_rgba(23,96,63,0.12)] transition resize-y`;

const FormSection = ({ title, icon: Icon, children }) => (
  <section className="space-y-5">
    <div className="flex items-center gap-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-700" aria-hidden="true">
        <Icon size={18} strokeWidth={1.75} />
      </span>
      <h3 className="font-serif text-lg text-gray-900 m-0">{title}</h3>
    </div>
    {children}
  </section>
);

const EditProgrammeForm = ({ programme, onClose, onSubmitted }) => {
  const programmeId = programme?._id;
  const { mutateAsync: updateProgram, isPending: isUpdating } = useUpdateProgram();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: getDefaultValues(programme) });

  const startDate = watch('startDate');

  useEffect(() => {
    if (programme) {
      reset(getDefaultValues(programme));
    }
  }, [programme, reset]);

  const onSubmit = async (data) => {
    if (!programmeId) return;
    try {
      const payload = {
        ...data,
        participant: data.participant === '' ? undefined : Number(data.participant),
        registrationFee: data.registrationFee === '' ? undefined : Number(data.registrationFee),
      };
      await updateProgram({ id: programmeId, ...payload });
      toast.success('Programme updated successfully!');
      onSubmitted?.();
    } catch (error) {
      toast.error(
        error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.'
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8 py-2">
      <div className="mb-1 rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700">
            {(programme?.title ?? '??').split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
          </div>
          <div className="min-w-0">
            <h4 className="m-0 truncate text-[15px] font-semibold leading-tight text-gray-900">
              {programme?.title}
            </h4>
            <p className="m-0 mt-0.5 text-xs text-gray-500">
              Editing existing programme · {programme?.programmeType ?? 'Programme'}
            </p>
          </div>
        </div>
      </div>

      <FormSection title="Programme overview" icon={Target}>
        <div>
          <label htmlFor="edit-prog-title" className={labelClass}>Programme title <Req /></label>
          <input
            id="edit-prog-title"
            {...register('title', {
              required: 'Programme title is required',
              minLength: { value: 3, message: 'Title must be at least 3 characters' },
            })}
            placeholder="e.g. Youth Leadership Programme 2026"
            className={inputClass(!!errors.title)}
          />
          {errors.title && <span className={errorClass} role="alert">{errors.title.message}</span>}
        </div>

        <div>
          <label htmlFor="edit-prog-description" className={labelClass}>Description <Req /></label>
          <textarea
            id="edit-prog-description"
            rows={4}
            {...register('description', { required: 'Description is required' })}
            placeholder="Describe what the programme covers, its goals, and target outcomes"
            className={textareaClass(!!errors.description)}
          />
          {errors.description && <span className={errorClass} role="alert">{errors.description.message}</span>}
        </div>
      </FormSection>

      <FormSection title="Type & schedule" icon={Calendar}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="edit-prog-type" className={labelClass}>Programme type <Req /></label>
            <select
              id="edit-prog-type"
              {...register('programmeType', { required: 'Type is required' })}
              className={inputClass(!!errors.programmeType)}
            >
              {programmeTypeOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            {errors.programmeType && <span className={errorClass} role="alert">{errors.programmeType.message}</span>}
          </div>

          <div>
            <label htmlFor="edit-prog-duration" className={labelClass}>Duration</label>
            <input
              id="edit-prog-duration"
              {...register('duration')}
              placeholder="e.g. 4 weeks, 6 months"
              className={inputClass(false)}
            />
          </div>

          <div>
            <label htmlFor="edit-prog-start" className={labelClass}>Start date <Req /></label>
            <input
              id="edit-prog-start"
              type="date"
              {...register('startDate', { required: 'Start date is required' })}
              className={inputClass(!!errors.startDate)}
            />
            {errors.startDate && <span className={errorClass} role="alert">{errors.startDate.message}</span>}
          </div>

          <div>
            <label htmlFor="edit-prog-end" className={labelClass}>End date <Req /></label>
            <input
              id="edit-prog-end"
              type="date"
              {...register('endDate', {
                required: 'End date is required',
                validate: (value) =>
                  !startDate || value >= startDate || 'End date cannot be before the start date',
              })}
              className={inputClass(!!errors.endDate)}
            />
            {errors.endDate && <span className={errorClass} role="alert">{errors.endDate.message}</span>}
          </div>
        </div>
      </FormSection>

      <FormSection title="Capacity & logistics" icon={Users}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="edit-prog-participant" className={labelClass}>Expected participants (target) <Req /></label>
            <input
              id="edit-prog-participant"
              type="number"
              min={1}
              {...register('participant', {
                required: 'Expected participant count is required',
                min: { value: 1, message: 'Enter at least 1 expected participant' },
              })}
              placeholder="50"
              className={inputClass(!!errors.participant)}
            />
            {errors.participant && <span className={errorClass} role="alert">{errors.participant.message}</span>}
          </div>

          <div>
            <label htmlFor="edit-prog-fee" className={labelClass}>Registration fee (₦) <Req /></label>
            <input
              id="edit-prog-fee"
              type="number"
              min={0}
              {...register('registrationFee', {
                required: 'Registration fee is required',
                min: { value: 0, message: 'Fee cannot be negative' },
              })}
              placeholder="0 for free programmes"
              className={inputClass(!!errors.registrationFee)}
            />
            {errors.registrationFee && <span className={errorClass} role="alert">{errors.registrationFee.message}</span>}
          </div>
        </div>

        <div>
          <label htmlFor="edit-prog-location" className={labelClass}>Location <Req /></label>
          <input
            id="edit-prog-location"
            {...register('location', { required: 'Location is required' })}
            placeholder="Venue name or online platform"
            className={inputClass(!!errors.location)}
          />
          {errors.location && <span className={errorClass} role="alert">{errors.location.message}</span>}
        </div>
      </FormSection>

      <FormSection title="Leadership & outcome" icon={HeartHandshake}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="edit-prog-coordinator" className={labelClass}>Coordinator <Req /></label>
            <input
              id="edit-prog-coordinator"
              {...register('coordinator', { required: 'Coordinator is required' })}
              placeholder="Programme coordinator name"
              className={inputClass(!!errors.coordinator)}
            />
            {errors.coordinator && <span className={errorClass} role="alert">{errors.coordinator.message}</span>}
          </div>

          <div>
            <label htmlFor="edit-prog-status" className={labelClass}>Status</label>
            <select
              id="edit-prog-status"
              {...register('status')}
              className={inputClass(false)}
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="edit-prog-beneficiary" className={labelClass}>Beneficiaries <Req /></label>
          <input
            id="edit-prog-beneficiary"
            {...register('beneficiary', { required: 'Beneficiaries are required' })}
            placeholder="Who benefits from this programme?"
            className={inputClass(!!errors.beneficiary)}
          />
          {errors.beneficiary && <span className={errorClass} role="alert">{errors.beneficiary.message}</span>}
        </div>

        <div>
          <label htmlFor="edit-prog-objective" className={labelClass}>Objective</label>
          <textarea
            id="edit-prog-objective"
            rows={3}
            {...register('objective')}
            placeholder="Optional — the specific objective(s) this programme aims to achieve"
            className={textareaClass(false)}
          />
        </div>
      </FormSection>

      <div className="flex flex-col items-stretch gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
        <Button type="button" variant="secondary" size="lg" onClick={onClose} icon={X} fullWidth>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="lg" loading={isUpdating} icon={Save} fullWidth>
          Update programme
        </Button>
      </div>
    </form>
  );
};

export default EditProgrammeForm;
