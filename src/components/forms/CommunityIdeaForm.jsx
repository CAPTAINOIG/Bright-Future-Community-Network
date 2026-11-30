import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  CheckCircle2,
  X,
  Plus,
  Lightbulb,
  Target,
  Users,
  MapPin,
  Tag,
  DollarSign,
  Gauge,
  AlertCircle,
} from 'lucide-react';
import { FormField, toast, Button } from '../ui';
import { useCreateCommunityIdea, useUpdateCommunityIdea } from '../../api/communityIdea';
import { Toaster } from 'sonner';

const categoryOptions = [
  'Health',
  'Education',
  'Infrastructure',
  'Agriculture',
  'Economic Development',
];

const priorityOptions = ['High', 'Medium', 'Low'];

const feasibilityOptions = ['Pending', 'Under Review', 'Approved', 'Rejected'];

const ControlledFormField = ({ control, name, rules, ...props }) => (
  <Controller
    control={control}
    name={name}
    rules={rules}
    render={({ field, fieldState }) => <FormField {...props} {...field} error={fieldState.error} />}
  />
);

const CommunityIdeaForm = ({ idea, onClose, onSubmitted }) => {
  const [submitted, setSubmitted] = useState(false);
  const isEditing = Boolean(idea?._id);

  const { mutateAsync: createCommunityIdea, isPending: isCreating } = useCreateCommunityIdea();
  const { mutateAsync: updateCommunityIdea, isPending: isUpdating } = useUpdateCommunityIdea();
  const isSaving = isCreating || isUpdating;

  const {
    control,
    handleSubmit,
    reset,
  } = useForm({
    defaultValues: {
      name: idea?.name ?? '',
      community: idea?.community ?? '',
      title: idea?.title ?? '',
      category: idea?.category ?? 'Health',
      priority: idea?.priority ?? 'Medium',
      estimatedBudget: idea?.estimatedBudget ?? '',
      beneficiary: idea?.beneficiary ?? '',
      challenge: idea?.challenge ?? '',
      solution: idea?.solution ?? '',
      feasibilityStatus: idea?.feasibilityStatus ?? 'Pending',
    },
  });

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        estimatedBudget:
          data.estimatedBudget === '' || data.estimatedBudget === null
            ? undefined
            : Number(data.estimatedBudget),
      };

      if (isEditing) {
        await updateCommunityIdea({ id: idea._id, ...payload });
        toast.success('Community idea updated successfully!');
      } else {
        const res = await createCommunityIdea(payload);
        toast.success('Community idea submitted successfully!');
      }

      setSubmitted(true);
      onSubmitted?.({ idea, ...data });
    } catch (error) {
      toast.error(
        error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.'
      );
    }
  };

  const handleSubmitAnother = () => {
    setSubmitted(false);
    reset({
      name: '',
      community: '',
      title: '',
      category: 'Health',
      priority: 'Medium',
      estimatedBudget: '',
      beneficiary: '',
      challenge: '',
      solution: '',
      feasibilityStatus: 'Pending',
    });
  };

  const handleCancel = () => {
    onClose?.();
  };

  return (
    <div>
      <Toaster position='right-top' />
      {submitted ? (
        <div className="py-8 text-center">
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-primary-50 text-primary-600 ring-1 ring-inset ring-primary-100">
            <CheckCircle2 size={32} />
          </div>
          <h3 className="mb-2 font-serif text-2xl text-gray-900">
            {isEditing ? 'Community idea updated!' : 'Community idea submitted!'}
          </h3>
          <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-gray-500">
            {isEditing
              ? `"${idea?.title || 'This idea'}" has been updated in the community ideas tracker.`
              : 'Great! The new community idea has been added to the BFCN idea tracker.'}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button variant="outline" size="lg" onClick={handleCancel} icon={X}>
              Back to ideas
            </Button>
            {!isEditing && (
              <Button variant="primary" size="lg" onClick={handleSubmitAnother} icon={Plus}>
                Submit another idea
              </Button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 py-2">
          <FormField
            label="Idea title"
            name="title"
            control={control}
            placeholder="e.g. Solar-powered borehole for the primary school"
            icon={Lightbulb}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <ControlledFormField
              label="Submitted by"
              required
              name="name"
              control={control}
              rules={{ required: 'Submitter name is required' }}
              placeholder="Full name"
              icon={Users}
            />

            <ControlledFormField
              label="Community"
              required
              name="community"
              control={control}
              rules={{ required: 'Community is required' }}
              placeholder="e.g. Oke-Elerin"
              icon={MapPin}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <ControlledFormField
              label="Category"
              type="select"
              name="category"
              control={control}
              icon={Tag}
            >
              {categoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </ControlledFormField>

            <ControlledFormField
              label="Priority"
              type="select"
              name="priority"
              control={control}
              icon={AlertCircle}
            >
              {priorityOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </ControlledFormField>
          </div>

          <ControlledFormField
            label="Beneficiaries"
            required
            name="beneficiary"
            control={control}
            rules={{ required: 'Beneficiaries are required' }}
            placeholder="Who will benefit? E.g. Students, Women, Traders"
            icon={Users}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <ControlledFormField
              label="Estimated budget (₦)"
              type="number"
              name="estimatedBudget"
              control={control}
              rules={{
                min: { value: 0, message: 'Budget cannot be negative' },
              }}
              placeholder="0"
              icon={DollarSign}
            />

            <ControlledFormField
              label="Feasibility status"
              type="select"
              name="feasibilityStatus"
              control={control}
              icon={Gauge}
            >
              {feasibilityOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </ControlledFormField>
          </div>

          <ControlledFormField
            label="Challenge / Problem"
            type="textarea"
            required
            name="challenge"
            control={control}
            rules={{ required: 'The challenge is required' }}
            placeholder="Describe the problem. Who is affected, and how is it showing up today?"
            rows={4}
          />

          <ControlledFormField
            label="Proposed solution"
            type="textarea"
            required
            name="solution"
            control={control}
            rules={{ required: 'A proposed solution is required' }}
            placeholder="What solution do you suggest?"
            rows={4}
            icon={Target}
          />

          <div className="flex flex-col items-stretch gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={handleCancel}
              icon={X}
              fullWidth
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              icon={Lightbulb}
              loading={isSaving}
              fullWidth
            >
              {isEditing ? 'Update idea' : 'Submit idea'}
            </Button>
          </div>
          <p className="mt-2 text-center text-xs leading-relaxed text-gray-500">
            Submitted ideas appear on the public Community Ideas tracker once reviewed.
          </p>
        </form>
      )}
    </div>
  );
};

export default CommunityIdeaForm;
