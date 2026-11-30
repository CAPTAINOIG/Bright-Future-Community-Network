import { useEffect, useMemo, useRef, useState } from 'react';
import { Trash2, UploadCloud } from 'lucide-react';

const DEFAULT_MAX = 8;

/**
 * Multi-image picker with click + drag & drop, used by the project create/edit forms.
 * `value` is an array of items:
 *   - { type: 'file', file }        → a newly picked File to upload
 *   - { type: 'url',  url }         → an image already stored on the server
 */
const ImageUpload = ({ value = [], onChange, max = DEFAULT_MAX, disabled = false, error }) => {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const items = Array.isArray(value) ? value : [];
  const isFull = items.length >= max;

  // Object URLs for file previews, recreated only when the file list changes.
  const fileUrls = useMemo(() => {
    const map = new Map();
    items.forEach((item) => {
      if (item?.type === 'file' && item.file) map.set(item.file, URL.createObjectURL(item.file));
    });
    return map;
  }, [items]);

  useEffect(() => () => fileUrls.forEach((url) => URL.revokeObjectURL(url)), [fileUrls]);

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []).filter((file) => file.type.startsWith('image/'));
    if (incoming.length === 0) return;
    const room = Math.max(max - items.length, 0);
    const accepted = incoming.slice(0, room).map((file) => ({ type: 'file', file }));
    if (accepted.length > 0) onChange?.([...items, ...accepted]);
  };

  const handleInputChange = (event) => {
    addFiles(event.target.files);
    event.target.value = '';
  };

  const openPicker = () => {
    if (!disabled && !isFull) inputRef.current?.click();
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    if (disabled || isFull) return;
    addFiles(event.dataTransfer?.files);
  };

  const removeAt = (index) => {
    if (disabled) return;
    onChange?.(items.filter((_, i) => i !== index));
  };

  const dropzoneClass = disabled || isFull
    ? 'cursor-not-allowed border-gray-200 bg-gray-50 opacity-70'
    : dragActive
      ? 'cursor-pointer border-primary-600 bg-primary-50'
      : 'cursor-pointer border-gray-300 bg-white hover:border-primary-600 hover:bg-primary-50/40';

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        aria-disabled={disabled || isFull}
        onClick={openPicker}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openPicker();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled && !isFull) setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${dropzoneClass} ${error ? 'border-red-400' : ''}`}
      >
        <span className="grid h-11 w-11 place-items-center rounded-full bg-primary-50 text-primary-700">
          <UploadCloud size={20} />
        </span>
        <p className="m-0 text-sm font-semibold text-gray-800">
          {isFull ? 'Maximum number of images reached' : 'Click to upload or drag images here'}
        </p>
        <p className="m-0 text-xs text-gray-500">PNG, JPG or WebP · up to {max} images</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleInputChange}
          disabled={disabled || isFull}
        />
      </div>

      {items.length > 0 && (
        <ul className="m-0 grid grid-cols-2 gap-3 p-0 sm:grid-cols-3 md:grid-cols-4">
          {items.map((item, index) => (
            <li
              key={item?.type === 'url' ? `url-${index}-${item.url}` : `file-${index}-${item?.file?.name}`}
              className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
            >
              <img
                src={item?.type === 'url' ? item.url : fileUrls.get(item.file)}
                alt=""
                className="h-24 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeAt(index)}
                disabled={disabled}
                aria-label="Remove image"
                className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-red-600 shadow-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <span className="block text-[13px] text-red-600">{error}</span>}
    </div>
  );
};

export default ImageUpload;
