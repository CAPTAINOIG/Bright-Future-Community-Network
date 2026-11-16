import { Controller } from 'react-hook-form';
import {
  Calendar,
  FileText,
  Image as ImageIcon,
  User,
} from 'lucide-react';
import { FormField } from '../../../components/ui';
import { categoryOptions, statusOptions } from './UtilsNews';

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

const NewsFields = ({ control }) => (
  <div className="space-y-5 py-2">
    <ControlledField
      label="Article title"
      required
      name="title"
      control={control}
      rules={{
        required: 'Title is required',
        minLength: { value: 5, message: 'Title must be at least 5 characters' },
      }}
      placeholder="Write a compelling headline"
      icon={FileText}
    />

    <ControlledField
      label="Summary"
      type="textarea"
      required
      name="summary"
      control={control}
      rules={{
        required: 'Summary is required',
      }}
      placeholder="Short summary shown on cards (1-2 sentences)"
      rows={2}
    />

    <ControlledField
      label="Article content"
      type="textarea"
      required
      name="content"
      control={control}
      rules={{
        required: 'Article content is required',
        minLength: { value: 50, message: 'Content must be at least 50 characters' },
      }}
      placeholder="Write the full article content here..."
      rows={7}
    />

    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <ControlledField
        label="Category"
        type="select"
        required
        name="category"
        control={control}
        rules={{ required: 'Category is required' }}
      >
        {categoryOptions
          .filter((option) => option.value !== 'All')
          .map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
      </ControlledField>

      <ControlledField
        label="Status"
        type="select"
        required
        name="status"
        control={control}
        rules={{ required: 'Status is required' }}
      >
        {statusOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </ControlledField>
    </div>

    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <ControlledField
        label="Author"
        required
        name="author"
        control={control}
        rules={{ required: 'Author name is required' }}
        placeholder="Author name"
        icon={User}
      />

      <Controller
        control={control}
        name="publishedAt"
        rules={{ required: 'Publish date is required' }}
        render={({ field, fieldState }) => (
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Publish date <span className="text-red-600 ml-0.5" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                value={field.value ?? ''}
                onChange={(e) => field.onChange(e.target.value)}
                onBlur={field.onBlur}
                className={`w-full h-[42px] px-4 pr-10 rounded-xl border ${
                  fieldState.error ? 'border-red-400' : 'border-gray-300'
                } bg-white text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 focus:shadow-[0_0_0_4px_rgba(23,96,63,0.12)] transition`}
              />
              <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
            {fieldState.error && (
              <div className="text-[13px] text-red-600 mt-1.5">{fieldState.error.message}</div>
            )}
          </div>
        )}
      />
    </div>

    <ControlledField
      label="Cover image URL"
      name="imageUrl"
      control={control}
      placeholder="https://images.unsplash.com/..."
      icon={ImageIcon}
    />
  </div>
);

export default NewsFields;
