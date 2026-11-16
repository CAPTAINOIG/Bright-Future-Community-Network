import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Calendar, CheckCircle2, Clock, DollarSign, HeartHandshake, MapPin, Plus, Tag, Target, Users, X } from 'lucide-react';
import { Button } from '../ui';
import { toast } from 'sonner';
import { useCreateProgram } from '../../api/program';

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

const getDefaultValues = () => ({
  title: '',
  description: '',
  programmeType: 'Training',
  duration: '',
  startDate: toDateInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()),
  endDate: toDateInput(new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString()),
  participant: '',
  registrationFee: '',
  location: '',
  coordinator: '',
  beneficiary: 'Entire communities across Oyo State.',
  objective: '',
  status: 'Pending',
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

const ProgrammeForm = ({ onClose, onSubmitted }) => {
  const [submitted, setSubmitted] = useState(false);
  const { mutateAsync: createProgram, isPending: isCreating } = useCreateProgram();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: getDefaultValues() });

  const startDate = watch('startDate');

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        participant: data.participant === '' ? undefined : Number(data.participant),
        registrationFee: data.registrationFee === '' ? undefined : Number(data.registrationFee),
      };
      const res = await createProgram(payload);
      console.log(res)
      toast.success('Programme created successfully!');
      setSubmitted(true);
      onSubmitted?.();
    } catch (error) {
      console.log(error)
      toast.error(
        error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.'
      );
    }
  };

  const handleSubmitAnother = () => {
    setSubmitted(false);
    reset(getDefaultValues());
  };

  if (submitted) {
    return (
      <div className="py-8 text-center">
        <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-primary-50 text-primary-600 ring-1 ring-inset ring-primary-100">
          <CheckCircle2 size={32} />
        </div>
        <h3 className="mb-2 font-serif text-2xl text-gray-900">Programme created successfully!</h3>
        <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-gray-500">
          Great! The new programme has been added to the BFCN programmes list.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button variant="secondary" size="lg" onClick={onClose} icon={X}>
            Back to programmes
          </Button>
          <Button variant="primary" size="lg" onClick={handleSubmitAnother} icon={Plus}>
            Create another programme
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8 py-2">
      <FormSection title="Programme overview" icon={Target}>
        <div>
          <label htmlFor="prog-title" className={labelClass}>Programme title <Req /></label>
          <input
            id="prog-title"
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
          <label htmlFor="prog-description" className={labelClass}>Description <Req /></label>
          <textarea
            id="prog-description"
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
            <label htmlFor="prog-type" className={labelClass}>Programme type <Req /></label>
            <select
              id="prog-type"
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
            <label htmlFor="prog-duration" className={labelClass}>Duration</label>
            <input
              id="prog-duration"
              {...register('duration')}
              placeholder="e.g. 4 weeks, 6 months"
              className={inputClass(false)}
            />
          </div>

          <div>
            <label htmlFor="prog-start" className={labelClass}>Start date <Req /></label>
            <input
              id="prog-start"
              type="date"
              {...register('startDate', { required: 'Start date is required' })}
              className={inputClass(!!errors.startDate)}
            />
            {errors.startDate && <span className={errorClass} role="alert">{errors.startDate.message}</span>}
          </div>

          <div>
            <label htmlFor="prog-end" className={labelClass}>End date <Req /></label>
            <input
              id="prog-end"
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
            <label htmlFor="prog-participant" className={labelClass}>Expected participants (target) <Req /></label>
            <input
              id="prog-participant"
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
            <label htmlFor="prog-fee" className={labelClass}>Registration fee (₦) <Req /></label>
            <input
              id="prog-fee"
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
        <p className="m-0 -mt-2 text-xs leading-relaxed text-gray-500">
          This is a planning target. Registrations and actual attendance are counted separately.
        </p>

        <div>
          <label htmlFor="prog-location" className={labelClass}>Location <Req /></label>
          <input
            id="prog-location"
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
            <label htmlFor="prog-coordinator" className={labelClass}>Coordinator <Req /></label>
            <input
              id="prog-coordinator"
              {...register('coordinator', { required: 'Coordinator is required' })}
              placeholder="Programme coordinator name"
              className={inputClass(!!errors.coordinator)}
            />
            {errors.coordinator && <span className={errorClass} role="alert">{errors.coordinator.message}</span>}
          </div>

          <div>
            <label htmlFor="prog-status" className={labelClass}>Status</label>
            <select
              id="prog-status"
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
          <label htmlFor="prog-beneficiary" className={labelClass}>Beneficiaries <Req /></label>
          <input
            id="prog-beneficiary"
            {...register('beneficiary', { required: 'Beneficiaries are required' })}
            placeholder="Who benefits from this programme?"
            className={inputClass(!!errors.beneficiary)}
          />
          {errors.beneficiary && <span className={errorClass} role="alert">{errors.beneficiary.message}</span>}
        </div>

        <div>
          <label htmlFor="prog-objective" className={labelClass}>Objective</label>
          <textarea
            id="prog-objective"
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
        <Button type="submit" variant="primary" size="lg" loading={isCreating} icon={Target} fullWidth>
          Create programme
        </Button>
      </div>
      <p className="text-center text-xs leading-relaxed text-gray-500">
        Programme details are visible to the public on the Programmes page once published.
      </p>
    </form>
  );
};

export default ProgrammeForm;
