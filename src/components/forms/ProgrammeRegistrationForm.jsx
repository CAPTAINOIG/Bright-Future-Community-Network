import { Controller, useForm } from 'react-hook-form';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Button, FormField } from '../ui';
import { useRegisterForProgramme } from '../../api/programmeRegistration';
import { saveRegistrationProfile, getRegistrationProfile } from '../../utils/registrationProfile';
import { AGE_RANGE_OPTIONS, GENDER_OPTIONS } from '../../utils/programmeRegistration';

const ControlledField = ({ control, name, rules, ...props }) => (
  <Controller
    control={control}
    name={name}
    rules={rules}
    render={({ field, fieldState }) => (
      <FormField {...props} {...field} error={fieldState.error} />
    )}
  />
);

const ProgrammeRegistrationForm = ({ programme, onSuccess, onError }) => {
  const saved = getRegistrationProfile();
  const { mutateAsync: registerForProgramme, isPending } = useRegisterForProgramme();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: saved.fullName ?? '',
      email: saved.email ?? '',
      phone: saved.phone ?? '',
      gender: saved.gender ?? '',
      ageRange: saved.ageRange ?? '',
      community: saved.community ?? '',
      motivation: '',
      additionalAnswers: '',
      consent: false,
    },
  });

  const onSubmit = async (data) => {
    const payload = {
      programmeId: programme._id,
      fullName: data.fullName.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      gender: data.gender,
      ageRange: data.ageRange,
      community: data.community.trim(),
      motivation: data.motivation.trim(),
      additionalAnswers: data.additionalAnswers?.trim() || '',
      consent: true,
    };

    try {
      const res = await registerForProgramme(payload);
      // Remember the personal details so the next registration prefills them.
      saveRegistrationProfile({
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        gender: payload.gender,
        ageRange: payload.ageRange,
        community: payload.community,
      });

      const registration = res?.data?.registration ?? res?.data ?? res ?? {};
      onSuccess?.(registration);
    } catch (error) {
      onError?.(error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <fieldset className="space-y-5 border-0 p-0 m-0">
        <legend className="mb-1 p-0 text-[13px] font-semibold uppercase tracking-[0.12em] text-gray-500">
          Personal information
        </legend>

        <ControlledField
          label="Full name"
          required
          name="fullName"
          control={control}
          rules={{ required: 'Full name is required' }}
          placeholder="e.g. Amina Yusuf"
          autoComplete="name"
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <ControlledField
            label="Email address"
            type="email"
            required
            name="email"
            control={control}
            rules={{
              required: 'Email address is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
            }}
            placeholder="you@example.com"
            autoComplete="email"
          />
          <ControlledField
            label="Phone number"
            type="tel"
            required
            name="phone"
            control={control}
            rules={{
              required: 'Phone number is required',
              minLength: { value: 7, message: 'Enter a valid phone number' },
            }}
            placeholder="e.g. 0803 000 0000"
            autoComplete="tel"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <ControlledField
            label="Gender"
            type="select"
            required
            name="gender"
            control={control}
            rules={{ required: 'Please select your gender' }}
            placeholder="Select gender"
          >
            {GENDER_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </ControlledField>

          <ControlledField
            label="Age range"
            type="select"
            required
            name="ageRange"
            control={control}
            rules={{ required: 'Please select your age range' }}
            placeholder="Select age range"
          >
            {AGE_RANGE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </ControlledField>
        </div>

        <ControlledField
          label="Community / residential area"
          required
          name="community"
          control={control}
          rules={{ required: 'Community or residential area is required' }}
          placeholder="Town, ward or community"
          autoComplete="address-level2"
        />
      </fieldset>

      <fieldset className="space-y-5 border-0 p-0 m-0">
        <legend className="mb-1 p-0 text-[13px] font-semibold uppercase tracking-[0.12em] text-gray-500">
          Additional information
        </legend>

        <ControlledField
          label="Why do you want to participate?"
          type="textarea"
          required
          name="motivation"
          control={control}
          rules={{
            required: 'Please tell us why you want to participate',
            minLength: { value: 20, message: 'Please write at least 20 characters' },
          }}
          placeholder="Share what you hope to gain from this programme."
          rows={4}
        />

        <ControlledField
          label="Relevant experience or additional information"
          type="textarea"
          name="additionalAnswers"
          control={control}
          placeholder="Optional — any experience, skills or support needs we should know about."
          rows={3}
        />
      </fieldset>

      <Controller
        control={control}
        name="consent"
        rules={{ required: 'Please confirm before submitting' }}
        render={({ field, fieldState }) => (
          <div>
            <label className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
              <input
                type="checkbox"
                checked={Boolean(field.value)}
                onChange={(event) => field.onChange(event.target.checked)}
                onBlur={field.onBlur}
                className="mt-0.5 h-4 w-4 shrink-0 accent-primary-700"
              />
              <span>
                I confirm the information provided is accurate and I agree that BFCN may contact me
                about this programme registration.
              </span>
            </label>
            {fieldState.error && (
              <p className="m-0 mt-1.5 text-[13px] text-red-600">{fieldState.error.message}</p>
            )}
          </div>
        )}
      />

      <div className="flex flex-col gap-3 border-t border-gray-100 pt-5">
        <Button type="submit" variant="primary" size="lg" loading={isPending} disabled={isPending} fullWidth>
          {isPending ? 'Submitting registration...' : 'Submit registration'}
        </Button>
        <p className="m-0 flex items-start gap-2 text-xs leading-relaxed text-gray-500">
          <ShieldCheck size={14} className="mt-0.5 shrink-0 text-primary-600" />
          Your details are used only to manage this registration and contact you about the programme.
        </p>
      </div>
    </form>
  );
};

/** Success panel shown after a registration is submitted. */
export const ProgrammeRegistrationSuccess = ({ registration, programme, onClose }) => {
  const reference = registration?.registrationNumber ?? registration?.reference;
  const status = registration?.status ?? 'Pending';

  return (
    <div className="py-4 text-center">
      <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-primary-50 text-primary-600 ring-1 ring-inset ring-primary-100">
        <CheckCircle2 size={32} />
      </div>
      <h3 className="m-0 font-serif text-2xl text-gray-900">Registration received</h3>
      <p className="mx-auto mt-2 mb-6 max-w-md text-sm leading-relaxed text-gray-600">
        Thank you for registering for {programme?.title || 'this programme'}. BFCN will review your
        registration and contact you with updates.
      </p>

      <dl className="mx-auto grid max-w-sm gap-3 rounded-2xl border border-gray-200 bg-white p-5 text-left">
        {reference && (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Reference
            </dt>
            <dd className="m-0 text-sm font-semibold text-gray-900">{reference}</dd>
          </div>
        )}
        <div className="flex items-center justify-between gap-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-gray-500">Status</dt>
          <dd className="m-0 text-sm font-semibold text-gray-900">{status}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-gray-500">Submitted</dt>
          <dd className="m-0 text-sm text-gray-900">
            {new Date().toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </dd>
        </div>
      </dl>

      <div className="mt-6">
        <Button type="button" variant="primary" size="lg" onClick={onClose}>
          Done
        </Button>
      </div>
    </div>
  );
};

export default ProgrammeRegistrationForm;
