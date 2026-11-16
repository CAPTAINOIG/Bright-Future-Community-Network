import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Save, X } from 'lucide-react';
import { Button, toast } from '../ui';
import { useUpdateCommunityIdea } from '../../api/communityIdea';
import CommunityIdeaFields from '../../pages/admin/CommunityIdeas/CommunityIdeaFields';

const getValues = (idea) => ({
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
});

const EditCommunityIdeaForm = ({ idea, onClose, onSubmitted }) => {
  const { mutateAsync: updateCommunityIdea, isPending } = useUpdateCommunityIdea();
  const { control, handleSubmit, reset } = useForm({ defaultValues: getValues(idea) });

  useEffect(() => {
    reset(getValues(idea));
  }, [idea, reset]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        estimatedBudget:
          data.estimatedBudget === '' || data.estimatedBudget === null
            ? undefined
            : Number(data.estimatedBudget),
      };
      const res = await updateCommunityIdea({ id: idea._id, ...payload });
      toast.success(res?.message || 'Community idea updated successfully!');
      onSubmitted?.(res?.data);
      onClose?.();
    } catch (error) {
      console.log(error);
      toast.error(
        error?.response?.data?.message || error?.message || 'Failed to update community idea.'
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="mb-1 rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <p className="m-0 text-[13px] text-gray-500">Editing community idea</p>
        <p className="m-0 mt-1 font-semibold text-gray-900">
          {idea?.title || idea?.challenge?.slice(0, 70) || 'Untitled idea'}
        </p>
      </div>
      <CommunityIdeaFields control={control} />
      <div className="flex flex-col items-stretch gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
        <Button type="button" variant="outline" size="lg" onClick={onClose} icon={X} fullWidth>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="lg" icon={Save} loading={isPending} fullWidth>
          Save changes
        </Button>
      </div>
    </form>
  );
};

export default EditCommunityIdeaForm;
