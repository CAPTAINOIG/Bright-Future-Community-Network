import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Images, Save, X } from 'lucide-react';
import { Button, ImageUpload, toast } from '../ui';
import { useUpdateGallery } from '../../api/gallery';
import useAuthStore from '../../store/useAuthStore';
import { Toaster } from 'sonner';

const typeOptions = ['Image', 'Video', 'Document', 'Audio'];

const categoryOptions = ['Events', 'Programmes', 'Projects', 'Community', 'Outreach', 'Training'];

const isImageType = (type) => (type ?? 'Image') === 'Image';

/** Existing stored image (only meaningful for image media) as an uploader item. */
const getInitialImages = (media) =>
  isImageType(media?.type) && media?.url ? [{ type: 'url', url: media.url }] : [];

const defaultsFor = (media) => ({
  title: media?.title ?? '',
  caption: media?.caption ?? '',
  url: isImageType(media?.type) ? '' : (media?.url ?? ''),
  type: media?.type ?? 'Image',
  category: media?.category ?? 'Events',
  tags: (media?.tags ?? []).join(', '),
  altText: media?.altText ?? '',
  credits: media?.credits ?? '',
});

const EditMediaForm = ({ media, onClose, onSubmitted }) => {
  const user = useAuthStore((state) => state.user);
  const { mutateAsync: updateGallery, isPending: isUpdateLoading, isError: isUpdateError } =
    useUpdateGallery();

  const [images, setImages] = useState(() => getInitialImages(media));

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: defaultsFor(media) });

  useEffect(() => {
    if (media) {
      reset(defaultsFor(media));
      setImages(getInitialImages(media));
    }
  }, [media, reset]);

  const type = watch('type');
  const showUploader = isImageType(type);

  const field = (name) =>
    `w-full h-12 px-4 rounded-xl border ${
      errors[name] ? 'border-red-400' : 'border-gray-300'
    } bg-white text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 focus:shadow-[0_0_0_4px_rgba(23,96,63,0.12)] transition`;

  const area = (name) =>
    `w-full min-h-[120px] px-4 py-3 rounded-xl border ${
      errors[name] ? 'border-red-400' : 'border-gray-300'
    } bg-white text-[15px] leading-relaxed text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 focus:shadow-[0_0_0_4px_rgba(23,96,63,0.12)] transition resize-y`;

  const onSubmit = async (data) => {
    const url = (data.url || '').trim();
    const files = images.filter((item) => item?.type === 'file' && item.file);
    const existingImages = images
      .filter((item) => item?.type === 'url' && item.url)
      .map((item) => item.url);

    if (url && !existingImages.includes(url)) existingImages.push(url);

    if (existingImages.length === 0 && files.length === 0) {
      toast.error('Upload or keep a media file.');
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
      data.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .forEach((t) => formData.append('tags', t));
      files.forEach((item) => formData.append('images', item.file));
      formData.append('existingImages', JSON.stringify(existingImages));

      const res = await updateGallery({ id: media?.id, data: formData });
      toast.success(res?.message || 'Media updated successfully');
      onSubmitted?.(res?.data);
      if (!isUpdateLoading && !isUpdateError) {
        onClose?.();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to update media.'
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Toaster position='top-right'/>
      <div className="flex items-center gap-4 rounded-[20px] border border-gray-200 bg-white px-5 py-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-primary-50 text-primary-700" aria-hidden="true">
          {media?.url && media?.type === 'Image' ? (
            <img
              src={media.url}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <Images size={20} strokeWidth={1.75} />
          )}
        </span>
        <div className="min-w-0">
          <p className="m-0 font-serif text-lg leading-snug text-gray-900">Update media details</p>
          <p className="m-0 mt-0.5 truncate text-[13px] text-gray-500">
            Editing {media?.title || 'this media'}
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="edit-media-title" className="mb-2 block text-sm font-semibold text-gray-800">Title <span className="text-red-600" aria-hidden="true">*</span></label>
        <input
          id="edit-media-title"
          {...register('title', {
            required: 'Required',
            minLength: { value: 2, message: 'Title must be at least 2 characters' },
          })}
          placeholder="e.g. 2025 Youth Summit Group Photo"
          className={field('title')}
        />
        {errors.title && (
          <span className="mt-1.5 block text-[13px] text-red-600" role="alert">{errors.title.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="edit-media-caption" className="mb-2 block text-sm font-semibold text-gray-800">Caption <span className="text-red-600" aria-hidden="true">*</span></label>
        <textarea
          id="edit-media-caption"
          {...register('caption', { required: 'Required' })}
          placeholder="Describe what this image/video shows"
          rows={3}
          className={area('caption')}
        />
        {errors.caption && (
          <span className="mt-1.5 block text-[13px] text-red-600" role="alert">{errors.caption.message}</span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="edit-media-type" className="mb-2 block text-sm font-semibold text-gray-800">Media type <span className="text-red-600" aria-hidden="true">*</span></label>
          <select
            id="edit-media-type"
            {...register('type', { required: 'Required' })}
            className={field('type')}
          >
            {typeOptions.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          {errors.type && (
            <span className="mt-1.5 block text-[13px] text-red-600" role="alert">{errors.type.message}</span>
          )}
        </div>

        <div>
          <label htmlFor="edit-media-category" className="mb-2 block text-sm font-semibold text-gray-800">Gallery category <span className="text-red-600" aria-hidden="true">*</span></label>
          <select
            id="edit-media-category"
            {...register('category', { required: 'Required' })}
            className={field('category')}
          >
            {categoryOptions.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          {errors.category && (
            <span className="mt-1.5 block text-[13px] text-red-600" role="alert">{errors.category.message}</span>
          )}
        </div>
      </div>

      {showUploader && (
        <div>
          <p className="mb-2 block text-sm font-semibold text-gray-800">Media image</p>
          <ImageUpload value={images} onChange={setImages} max={1} disabled={isUpdateLoading} />
          <p className="mt-2 text-xs leading-relaxed text-gray-500">
            Replace the image or keep the current one.
          </p>
        </div>
      )}

      <div>
        <label htmlFor="edit-media-url" className="mb-2 block text-sm font-semibold text-gray-800">
          {showUploader ? 'Or paste an image URL (optional)' : 'Media URL'} {!showUploader && <span className="text-red-600" aria-hidden="true">*</span>}
        </label>
        <input
          type="url"
          id="edit-media-url"
          {...register('url', {
            validate: (value) =>
              !value || /^https?:\/\/.+/.test(value) || 'Must be a valid URL starting with http(s)',
          })}
          placeholder="https://..."
          className={field('url')}
        />
        {errors.url && (
          <span className="mt-1.5 block text-[13px] text-red-600" role="alert">{errors.url.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="edit-media-tags" className="mb-2 block text-sm font-semibold text-gray-800">Tags (comma-separated)</label>
        <input
          id="edit-media-tags"
          {...register('tags')}
          placeholder="e.g. youth, summit, 2025, abuja"
          className={field('tags')}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="edit-media-altText" className="mb-2 block text-sm font-semibold text-gray-800">Alt text (accessibility)</label>
          <input
            id="edit-media-altText"
            {...register('altText')}
            placeholder="Describe the image for screen readers"
            className={field('altText')}
          />
        </div>

        <div>
          <label htmlFor="edit-media-credits" className="mb-2 block text-sm font-semibold text-gray-800">Photographer / credits</label>
          <input
            id="edit-media-credits"
            {...register('credits')}
            placeholder="e.g. Photo by BFCN Media Team"
            className={field('credits')}
          />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-6 sm:flex-row">
        <Button
          type="button"
          variant="secondary"
          size="lg"
          icon={X}
          onClick={onClose}
          fullWidth
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          icon={Save}
          loading={isUpdateLoading}
          fullWidth
        >
          Save changes
        </Button>
      </div>
    </form>
  );
};

export default EditMediaForm;
