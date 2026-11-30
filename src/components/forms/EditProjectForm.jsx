import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Briefcase,
  Calendar,
  DollarSign,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Button, ImageUpload } from '../ui';
import { useUpdateProject } from '../../api/project';

const labelClass = 'block text-sm font-semibold text-gray-800 mb-2';
const errorClass = 'text-[13px] text-red-600 mt-1.5 block';

const Req = () => (
  <span className="text-red-600 ml-0.5" aria-hidden="true">
    *
  </span>
);

const FormSection = ({ title, children }) => (
  <section className="space-y-5">
    <div className="flex items-center gap-4">
      <h3 className="font-serif text-lg text-gray-900 m-0 shrink-0">{title}</h3>
      <span className="h-px flex-1 bg-gray-200" aria-hidden="true" />
    </div>
    {children}
  </section>
);

const getDefaultValues = (project) => ({
  title: project?.title ?? '',
  description: project?.description ?? '',
  startDate: project?.startDate?.slice(0, 10) ?? '',
  endDate: project?.endDate?.slice(0, 10) ?? '',
  budget: project?.budget ?? '',
  category: project?.category ?? 'Education',
  targetBeneficiaries: project?.targetBeneficiaries ?? '',
  projectLead: project?.projectLead ?? '',
  progress: project?.progress ?? 0,
  status: project?.status ?? 'Planning',
});

/** Normalises stored images (string URLs or { url } objects) into uploader items. */
const getInitialImages = (project) =>
  (project?.images ?? [])
    .map((image) => (typeof image === 'string' ? image : image?.url))
    .filter(Boolean)
    .map((url) => ({ type: 'url', url }));

/** Multipart payload: scalars + new image files (`images`) + kept image URLs (`existingImages`). */
const buildProjectFormData = (data, imageItems) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    formData.append(key, value);
  });
  const existingImages = [];
  imageItems.forEach((item) => {
    if (item?.type === 'file' && item.file) formData.append('images', item.file);
    else if (item?.type === 'url' && item.url) existingImages.push(item.url);
  });
  formData.append('existingImages', JSON.stringify(existingImages));
  return formData;
};

/**
 * Dedicated admin form for editing an existing project.
 * Separate from ProjectForm so create and edit stay focused and single-purpose.
 */
const EditProjectForm = ({ project, onClose, onSubmitted }) => {
  const { mutateAsync: updateProject, isPending } = useUpdateProject();

  const [images, setImages] = useState(() => getInitialImages(project));

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: getDefaultValues(project) });

  const inputClass = (field) =>
    `w-full h-12 px-4 rounded-xl border ${errors[field] ? 'border-red-400' : 'border-gray-300'
    } bg-white text-[15px] text-gray-900 placeholder:text-gray-400
    focus:outline-none focus:border-primary-600
    focus:shadow-[0_0_0_4px_rgba(23,96,63,0.12)] transition`;

  const textareaClass = (field) =>
    `w-full min-h-[140px] px-4 py-3 rounded-xl border ${errors[field] ? 'border-red-400' : 'border-gray-300'
    } bg-white text-[15px] leading-relaxed text-gray-900
    placeholder:text-gray-400 focus:outline-none focus:border-primary-600
    focus:shadow-[0_0_0_4px_rgba(23,96,63,0.12)] transition resize-y`;

  const onSubmit = async (data) => {
    try {
      const res = await updateProject({ id: project?._id, data: buildProjectFormData(data, images) });
      toast.success(res?.message || 'Project updated successfully!');
      onSubmitted?.(res?.data ?? data);
      onClose?.();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to update project.');
    }
  };

  const handleCancel = () => {
    reset(getDefaultValues(project));
    setImages(getInitialImages(project));
    onClose?.();
  };

  return (
    <div>
      <Toaster position="top-right" />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-10">
        <FormSection title="Project details">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label htmlFor="edit-project-title" className={labelClass}>
                Project title <Req />
              </label>
              <input
                id="edit-project-title"
                {...register('title', {
                  required: 'Project title is required',
                  minLength: { value: 3, message: 'Title must be at least 3 characters' },
                })}
                placeholder="e.g. Back-to-School Support Initiative 2026"
                aria-invalid={!!errors.title}
                className={inputClass('title')}
              />
              {errors.title && <span className={errorClass} role="alert">{errors.title.message}</span>}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="edit-project-description" className={labelClass}>
                Description <Req />
              </label>
              <textarea
                id="edit-project-description"
                {...register('description', {
                  required: 'Description is required',
                  minLength: { value: 10, message: 'Description must be at least 10 characters' },
                })}
                placeholder="Describe the project, objectives, key activities, and expected impact"
                rows={5}
                aria-invalid={!!errors.description}
                className={textareaClass('description')}
              />
              {errors.description && <span className={errorClass} role="alert">{errors.description.message}</span>}
            </div>
          </div>
        </FormSection>

        <FormSection title="Project timeline">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="edit-project-startDate" className={labelClass}>
                Start date <Req />
              </label>
              <div className="relative">
                <input
                  id="edit-project-startDate"
                  type="date"
                  {...register('startDate', {
                    required: 'Start date is required',
                    validate: (value, values) =>
                      !values.endDate || value <= values.endDate || 'Start date cannot be after the end date',
                  })}
                  aria-invalid={!!errors.startDate}
                  className={`${inputClass('startDate')} pr-10`}
                />
                <Calendar size={17} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              {errors.startDate && <span className={errorClass} role="alert">{errors.startDate.message}</span>}
            </div>

            <div>
              <label htmlFor="edit-project-endDate" className={labelClass}>
                End date <Req />
              </label>
              <div className="relative">
                <input
                  id="edit-project-endDate"
                  type="date"
                  {...register('endDate', {
                    required: 'End date is required',
                    validate: (value, values) =>
                      !values.startDate || value >= values.startDate || 'End date cannot be before the start date',
                  })}
                  aria-invalid={!!errors.endDate}
                  className={`${inputClass('endDate')} pr-10`}
                />
                <Calendar size={17} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              {errors.endDate && <span className={errorClass} role="alert">{errors.endDate.message}</span>}
            </div>
          </div>
        </FormSection>

        <FormSection title="Budget and beneficiaries">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="edit-project-budget" className={labelClass}>
                Budget (₦) <Req />
              </label>
              <div className="relative">
                <DollarSign size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="edit-project-budget"
                  type="number"
                  min="0"
                  step="any"
                  {...register('budget', {
                    required: 'Budget is required',
                    valueAsNumber: true,
                    validate: (value) => (Number.isFinite(value) && value >= 0) || 'Enter a valid non-negative budget',
                  })}
                  placeholder="500000"
                  aria-invalid={!!errors.budget}
                  className={`${inputClass('budget')} pl-11`}
                />
              </div>
              {errors.budget && <span className={errorClass} role="alert">{errors.budget.message}</span>}
            </div>

            <div>
              <label htmlFor="edit-project-category" className={labelClass}>
                Category <Req />
              </label>
              <div className="relative">
                <Sparkles size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <select
                  id="edit-project-category"
                  {...register('category', { required: 'Category is required' })}
                  aria-invalid={!!errors.category}
                  className={`${inputClass('category')} pl-11`}
                >
                  <option value="Education">Education</option>
                  <option value="HealthCare">HealthCare</option>
                  <option value="Welfare">Welfare</option>
                  <option value="Community Development">Community Development</option>
                  <option value="Youth Empowerment">Youth Empowerment</option>
                  <option value="Women Empowerment">Women Empowerment</option>
                  <option value="Environment">Environment</option>
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Food">Food</option>
                  <option value="Shelter">Shelter</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              {errors.category && <span className={errorClass} role="alert">{errors.category.message}</span>}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="edit-project-targetBeneficiaries" className={labelClass}>
                Target beneficiaries <Req />
              </label>
              <div className="relative">
                <Users size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="edit-project-targetBeneficiaries"
                  type="number"
                  min="1"
                  step="1"
                  {...register('targetBeneficiaries', {
                    required: 'Target beneficiaries is required',
                    valueAsNumber: true,
                    validate: (value) => (Number.isInteger(value) && value >= 1) || 'Enter a whole number of at least 1 beneficiary',
                  })}
                  placeholder="e.g. 100"
                  aria-invalid={!!errors.targetBeneficiaries}
                  className={`${inputClass('targetBeneficiaries')} pl-11`}
                />
              </div>
              {errors.targetBeneficiaries && <span className={errorClass} role="alert">{errors.targetBeneficiaries.message}</span>}
            </div>
          </div>
        </FormSection>

        <FormSection title="Project management">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="edit-project-projectLead" className={labelClass}>
                Project lead <Req />
              </label>
              <div className="relative">
                <Target size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="edit-project-projectLead"
                  {...register('projectLead', { required: 'Project lead is required' })}
                  placeholder="Project manager / lead name"
                  aria-invalid={!!errors.projectLead}
                  className={`${inputClass('projectLead')} pl-11`}
                />
              </div>
              {errors.projectLead && <span className={errorClass} role="alert">{errors.projectLead.message}</span>}
            </div>

            <div>
              <label htmlFor="edit-project-status" className={labelClass}>
                Status <Req />
              </label>
              <select
                id="edit-project-status"
                {...register('status', { required: 'Status is required' })}
                aria-invalid={!!errors.status}
                className={inputClass('status')}
              >
                <option value="Planning">Planning</option>
                <option value="Fundraising">Fundraising</option>
                <option value="Active">Active</option>
                <option value="Ongoing">Ongoing</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              {errors.status && <span className={errorClass} role="alert">{errors.status.message}</span>}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="edit-project-progress" className={labelClass}>
                Progress ({'%'})
              </label>
              <input
                id="edit-project-progress"
                type="number"
                min="0"
                max="100"
                step="1"
                {...register('progress', {
                  valueAsNumber: true,
                  validate: (value) =>
                    (Number.isInteger(value) && value >= 0 && value <= 100) || 'Progress must be between 0 and 100',
                })}
                placeholder="e.g. 40"
                aria-invalid={!!errors.progress}
                className={inputClass('progress')}
              />
              {errors.progress && <span className={errorClass} role="alert">{errors.progress.message}</span>}
            </div>
          </div>
        </FormSection>

        <FormSection title="Project images">
          <ImageUpload value={images} onChange={setImages} disabled={isPending} />
          <p className="m-0 text-xs text-gray-500">
            Add new photos or remove existing ones. Saved images stay with the project.
          </p>
        </FormSection>

        <div className="flex flex-col-reverse sm:flex-row gap-3 pt-6 border-t border-gray-200">
          <Button type="button" variant="secondary" onClick={handleCancel} size="lg" icon={X} fullWidth>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="lg" loading={isPending} fullWidth icon={Briefcase}>
            Update project
          </Button>
        </div>

        <p className="text-xs text-center text-gray-500">
          Changes are saved to the project record and reflected across the dashboard.
        </p>
      </form>
    </div>
  );
};

export default EditProjectForm;
