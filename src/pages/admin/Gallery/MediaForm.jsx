import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, X, Upload, Tag, Image as ImageIcon, FileType } from 'lucide-react';
import { FormField, ImageUpload, toast, Button } from '../../../components/ui';
import { useCreateGallery } from '../../../api/gallery';
import useAuthStore from '../../../store/useAuthStore';

const isImageType = (type) => (type ?? 'Image') === 'Image';

const MediaForm = ({ onClose, onSubmitted }) => {
  const [submitted, setSubmitted] = useState(false);
  const [images, setImages] = useState([]);
  const user = useAuthStore((state) => state.user);
  const { mutateAsync: createGallery, isPending: isCreating } = useCreateGallery();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      caption: '',
      type: 'Image',
      category: 'Events',
      url: '',
      tags: '',
      altText: '',
      credits: '',
    },
  });

  const type = watch('type');
  const showUploader = isImageType(type);

  const onSubmit = async (data) => {
    const url = (data.url || '').trim();
    const files = images.filter((item) => item?.type === 'file' && item.file);

    if (files.length === 0 && !url) {
      toast.error('Upload an image or paste a media URL.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', data.title.trim());
      formData.append('caption', data.caption.trim());
      formData.append('type', data.type);
      formData.append('category', data.category);
      formData.append('altText', (data.altText || data.title).trim());
      formData.append('credits', (data.credits || 'BFCN Media Team').trim());
      formData.append('uploadedBy', user?.email || 'BFCN Admin');
      formData.append('status', 'published');

      if (url) formData.append('url', url);
      data.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .forEach((t) => formData.append('tags', t));
      files.forEach((item) => formData.append('images', item.file));

      await createGallery(formData);
      toast.success('Media uploaded successfully!');
      setSubmitted(true);
      onSubmitted?.();
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          'Something went wrong. Please try again.',
      );
    }
  };

  const handleSubmitAnother = () => {
    setSubmitted(false);
    reset({
      title: '', caption: '', type: 'Image', category: 'Events',
      url: '', tags: '', altText: '', credits: '',
    });
    setImages([]);
  };

  const handleCancel = () => {
    reset();
    setImages([]);
    onClose?.();
  };

  return (
    <div>
      {submitted ? (
        <div className="py-8 text-center">
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-primary-50 text-primary-600 ring-1 ring-inset ring-primary-100">
            <CheckCircle2 size={32} />
          </div>
          <h3 className="mb-2 font-serif text-2xl text-gray-900">
            Media added successfully!
          </h3>
          <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-gray-500">
            Great! The media item is now live in the BFCN public gallery.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button variant="outline" size="lg" onClick={handleCancel} icon={X}>
              Back to gallery
            </Button>
            <Button variant="primary" size="lg" onClick={handleSubmitAnother} icon={Upload}>
              Upload another item
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 py-2">
          <FormField
            label="Title"
            required
            {...register('title', {
              required: 'Title is required',
              minLength: { value: 2, message: 'Title must be at least 2 characters' },
            })}
            error={errors.title}
            placeholder="e.g. 2025 Youth Summit Group Photo"
            icon={ImageIcon}
          />

          <FormField
            label="Caption"
            type="textarea"
            required
            {...register('caption', { required: 'Caption is required' })}
            error={errors.caption}
            placeholder="Describe what this image/video shows"
            rows={3}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField
              label="Media type"
              type="select"
              required
              {...register('type', { required: 'Media type is required' })}
              error={errors.type}
              icon={FileType}
            >
              <option value="Image">Image</option>
              <option value="Video">Video</option>
              <option value="Document">Document</option>
              <option value="Audio">Audio</option>
            </FormField>

            <FormField
              label="Gallery category"
              type="select"
              required
              {...register('category', { required: 'Category is required' })}
              error={errors.category}
              icon={Tag}
            >
              <option value="Events">Events</option>
              <option value="Programmes">Programmes</option>
              <option value="Projects">Projects</option>
              <option value="Community">Community</option>
              <option value="Outreach">Outreach</option>
              <option value="Training">Training</option>
            </FormField>
          </div>

          {showUploader && (
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">Upload image</label>
              <ImageUpload value={images} onChange={setImages} max={1} disabled={isCreating} />
            </div>
          )}

          <FormField
            label={showUploader ? 'Or paste an image URL (optional)' : 'Media URL'}
            required={!showUploader}
            type="url"
            {...register('url', {
              validate: (value) =>
                !value || /^https?:\/\/.+/.test(value) || 'Must be a valid URL starting with http(s)',
            })}
            error={errors.url}
            placeholder="https://..."
            icon={Upload}
          />

          <FormField
            label="Tags (comma-separated)"
            {...register('tags')}
            error={errors.tags}
            placeholder="e.g. youth, summit, 2025, abuja"
            icon={Tag}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField
              label="Alt text (accessibility)"
              {...register('altText')}
              error={errors.altText}
              placeholder="Describe the image for screen readers"
            />
            <FormField
              label="Photographer / credits"
              {...register('credits')}
              error={errors.credits}
              placeholder="e.g. Photo by BFCN Media Team"
            />
          </div>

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
              icon={Upload}
              loading={isCreating}
              fullWidth
            >
              Upload media
            </Button>
          </div>
          <p className="mt-2 text-center text-xs leading-relaxed text-gray-500">
            Upload an image file, or paste a link for video, document, or audio media.
          </p>
        </form>
      )}
    </div>
  );
};

export default MediaForm;
