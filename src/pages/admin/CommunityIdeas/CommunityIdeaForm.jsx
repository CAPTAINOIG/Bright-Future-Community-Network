import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Lightbulb, Plus, X } from 'lucide-react';
import { Button, toast } from '../../../components/ui';
import { useCreateCommunityIdea } from '../../../api/communityIdea';
import CommunityIdeaFields from './CommunityIdeaFields';

const initialValues = {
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
};

const CommunityIdeaForm = ({ onClose, onSubmitted }) => {
  const [submitted, setSubmitted] = useState(false);
  const { mutateAsync: createCommunityIdea, isPending } = useCreateCommunityIdea();
  const { control, handleSubmit, reset } = useForm({ defaultValues: initialValues });

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        estimatedBudget:
          data.estimatedBudget === '' || data.estimatedBudget === null
            ? undefined
            : Number(data.estimatedBudget),
      };
      const res = await createCommunityIdea(payload);
      console.log(res);
      toast.success('Community idea submitted successfully!');
      setSubmitted(true);
      onSubmitted?.({ ...data });
    } catch (error) {
      console.log(error);
      toast.error(
        error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.'
      );
    }
  };

  const handleSubmitAnother = () => {
    reset(initialValues);
    setSubmitted(false);
  };

  return submitted ? (
    <div className="py-8 text-center">
      <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-primary-50 text-primary-600 ring-1 ring-inset ring-primary-100">
        <CheckCircle2 size={32} />
      </div>
      <h3 className="mb-2 font-serif text-2xl text-gray-900">Community idea submitted!</h3>
      <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-gray-500">
        Great! The new community idea has been added to the BFCN idea tracker.
      </p>
      <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button variant="outline" size="lg" onClick={onClose} icon={X}>
          Back to ideas
        </Button>
        <Button variant="primary" size="lg" onClick={handleSubmitAnother} icon={Plus}>
          Submit another idea
        </Button>
      </div>
    </div>
  ) : (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <CommunityIdeaFields control={control} />
      <div className="flex flex-col items-stretch gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
        <Button type="button" variant="outline" size="lg" onClick={onClose} icon={X} fullWidth>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="lg" icon={Lightbulb} loading={isPending} fullWidth>
          Submit idea
        </Button>
      </div>
      <p className="mt-2 text-center text-xs leading-relaxed text-gray-500">
        Submitted ideas appear on the public Community Ideas tracker once reviewed.
      </p>
    </form>
  );
};

export default CommunityIdeaForm;
