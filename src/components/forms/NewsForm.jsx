import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, FileText, Plus, X } from 'lucide-react';
import { Button, toast } from '../ui';
import { useCreateNews } from '../../api/news';
import NewsFields from '../../pages/admin/News/NewsFields';

const initialValues = {
  title: '',
  summary: '',
  content: '',
  category: 'general',
  author: '',
  imageUrl: '',
  status: 'pending',
  publishedAt: new Date().toISOString().slice(0, 10),
};

const NewsForm = ({ onClose, onSubmitted }) => {
  const [submitted, setSubmitted] = useState(false);
  const { mutateAsync: createNews, isPending } = useCreateNews();
  const { control, handleSubmit, reset } = useForm({ defaultValues: initialValues });

  const onSubmit = async (data) => {
    try {
      await createNews({
        title: data.title,
        summary: data.summary,
        content: data.content,
        category: data.category,
        author: data.author,
        imageUrl: data.imageUrl,
        status: data.status,
        publishedAt: new Date(data.publishedAt).toISOString(),
      });
      toast.success('Article created successfully!');
      setSubmitted(true);
      onSubmitted?.();
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error(error.response?.data?.message || error?.message || 'Something went wrong. Please try again.');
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
      <h3 className="mb-2 font-serif text-2xl text-gray-900">Article created successfully!</h3>
      <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-gray-500">
        Great! Your article has been saved and is pending review.
      </p>
      <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button variant="outline" size="lg" onClick={onClose} icon={X}>
          Back to articles
        </Button>
        <Button variant="primary" size="lg" onClick={handleSubmitAnother} icon={Plus}>
          Write another article
        </Button>
      </div>
    </div>
  ) : (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <NewsFields control={control} />
      <div className="flex flex-col items-stretch gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
        <Button type="button" variant="outline" size="lg" onClick={onClose} icon={X} fullWidth>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="lg" icon={FileText} loading={isPending} fullWidth>
          Create article
        </Button>
      </div>
      <p className="mt-2 text-center text-xs leading-relaxed text-gray-500">
        Published articles appear on the News page for the public.
      </p>
    </form>
  );
};

export default NewsForm;
