import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Save, UserCog, X } from 'lucide-react';
import { Button, toast } from '../ui';
import { useUpdateProgrammeRegistration } from '../../api/programmeRegistration';

const getDefaults = (registration) => ({
  fullName: registration?.fullName ?? '',
  email: registration?.email ?? '',
  phone: registration?.phone ?? '',
  community: registration?.community ?? '',
});

/**
 * Admin form for editing a single programme registration (participant).
 * Mirrors the EditMemberForm layout so every admin edit drawer feels the same.
 */
const EditParticipantForm = ({ registration, onClose, onSubmitted }) => {
  const registrationId = registration?._id;
  const { mutateAsync: updateRegistration, isPending } = useUpdateProgrammeRegistration();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: getDefaults(registration) });

  useEffect(() => {
    if (registration) reset(getDefaults(registration));
  }, [registration, reset]);

  const field = (name) =>
    `w-full h-12 px-4 rounded-xl border ${
      errors[name] ? 'border-red-400' : 'border-gray-300'
    } bg-white text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 focus:shadow-[0_0_0_4px_rgba(23,96,63,0.12)] transition`;

  const onSubmit = async (data) => {
    try {
      const res = await updateRegistration({
        registrationId,
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        community: data.community.trim(),
      });
      toast.success(res?.message || 'Participant updated successfully');
      onSubmitted?.(res?.data);
      onClose?.();
    } catch (error) {
      toast.error(
        error?.response?.data?.message || error?.message || 'Failed to update participant.'
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="flex items-center gap-4 rounded-[20px] border border-gray-200 bg-white px-5 py-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-700" aria-hidden="true">
          <UserCog size={20} strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="m-0 font-serif text-lg leading-snug text-gray-900">Update participant</p>
          <p className="m-0 mt-0.5 text-[13px] text-gray-500">
            Editing {registration?.fullName || 'this registration'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label htmlFor="edit-participant-fullName" className="mb-2 block text-sm font-semibold text-gray-800">
            Full name <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            id="edit-participant-fullName"
            {...register('fullName', { required: 'Required' })}
            placeholder="Full name"
            className={field('fullName')}
          />
          {errors.fullName && (
            <span className="mt-1.5 block text-[13px] text-red-600" role="alert">{errors.fullName.message}</span>
          )}
        </div>

        <div>
          <label htmlFor="edit-participant-email" className="mb-2 block text-sm font-semibold text-gray-800">
            Email <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            type="email"
            id="edit-participant-email"
            {...register('email', {
              required: 'Required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
            })}
            placeholder="name@email.com"
            className={field('email')}
          />
          {errors.email && (
            <span className="mt-1.5 block text-[13px] text-red-600" role="alert">{errors.email.message}</span>
          )}
        </div>

        <div>
          <label htmlFor="edit-participant-phone" className="mb-2 block text-sm font-semibold text-gray-800">
            Phone <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            id="edit-participant-phone"
            {...register('phone', { required: 'Required' })}
            placeholder="e.g. 0803 000 0000"
            className={field('phone')}
          />
          {errors.phone && (
            <span className="mt-1.5 block text-[13px] text-red-600" role="alert">{errors.phone.message}</span>
          )}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="edit-participant-community" className="mb-2 block text-sm font-semibold text-gray-800">
            Community / residential area <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            id="edit-participant-community"
            {...register('community', { required: 'Required' })}
            placeholder="Town, ward or community"
            className={field('community')}
          />
          {errors.community && (
            <span className="mt-1.5 block text-[13px] text-red-600" role="alert">{errors.community.message}</span>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-6 sm:flex-row">
        <Button type="button" variant="secondary" size="lg" icon={X} onClick={onClose} fullWidth>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="lg" icon={Save} loading={isPending} fullWidth>
          Save changes
        </Button>
      </div>
    </form>
  );
};

export default EditParticipantForm;
