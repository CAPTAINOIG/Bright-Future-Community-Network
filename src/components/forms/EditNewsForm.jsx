import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Save, X } from 'lucide-react';
import { Button, toast } from '../ui';
import { useUpdateNews } from '../../api/news';
import NewsFields from '../../pages/admin/News/NewsFields';

const getValues = (article) => ({
  title: article?.title ?? '',
  summary: article?.summary ?? '',
  content: article?.content ?? '',
  category: article?.category ?? 'general',
  status: article?.status ?? 'pending',
  author: article?.author ?? '',
  imageUrl: article?.imageUrl ?? '',
  publishedAt: article?.publishedAt
    ? new Date(article.publishedAt).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10),
});

const EditNewsForm = ({ article, onClose, onSubmitted }) => {
  const { mutateAsync: updateNews, isPending } = useUpdateNews();
  const { control, handleSubmit, reset } = useForm({ defaultValues: getValues(article) });

  useEffect(() => {
    reset(getValues(article));
  }, [article, reset]);

  const onSubmit = async (data) => {
    try {
      await updateNews({
        id: article._id,
        data: {
          title: data.title,
          summary: data.summary,
          content: data.content,
          category: data.category,
          status: data.status,
          author: data.author,
          imageUrl: data.imageUrl,
          publishedAt: new Date(data.publishedAt).toISOString(),
        },
      });
      toast.success('Article updated successfully!');
      onSubmitted?.();
      onClose?.();
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error(error.response?.data?.message || error?.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="mb-1 space-y-1.5 rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700">
            {(article?.title ?? '??').split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
          </div>
          <div className="min-w-0">
            <h4 className="m-0 truncate text-[15px] font-semibold leading-tight text-gray-900">
              {article?.title}
            </h4>
            <p className="m-0 mt-0.5 text-xs text-gray-500">Editing article · {article?.status ?? 'pending'}</p>
          </div>
        </div>
      </div>

      <NewsFields control={control} />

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

export default EditNewsForm;
