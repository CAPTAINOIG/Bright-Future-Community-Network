import {
  Calendar,
  Eye,
  Heart,
  Image as ImageIcon,
  Pencil,
  PlayCircle,
  User,
  X,
} from 'lucide-react';
import { Button } from '../../../components/ui';
import { DetailItem, SectionLabel, pillClass } from '../components/AdminUI';

const typeTone = {
  Image: 'success',
  Video: 'accent',
  Document: 'neutral',
  Audio: 'neutral',
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const MediaDetails = ({ media, onEdit, onClose }) => {
  if (!media) return null;

  const isImage = media.type === 'Image';
  const isVideo = media.type === 'Video';

  return (
    <div className="space-y-6">
      {/* Preview */}
      <div className="overflow-hidden rounded-[20px] border border-gray-200 bg-gray-50">
        {isImage && media.url ? (
          <img
            src={media.url}
            alt={media.altText || media.title}
            className="max-h-64 w-full object-cover"
            loading="lazy"
          />
        ) : isVideo ? (
          <div className="flex h-40 items-center justify-center bg-gradient-to-br from-primary-50 to-accent-50">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-white text-primary-600 shadow-sm">
              <PlayCircle size={32} />
            </div>
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center bg-gray-100">
            <ImageIcon size={40} className="text-gray-300" />
          </div>
        )}
        <div className="p-4">
          <div className="mb-2 flex flex-wrap gap-2">
            <span className={pillClass(typeTone[media.type] || 'neutral')}>{media.type}</span>
            <span className={pillClass('neutral')}>{media.category}</span>
          </div>
          <h3 className="m-0 font-serif text-xl leading-snug text-gray-900">{media.title}</h3>
          {media.caption && (
            <p className="m-0 mt-2 text-sm leading-relaxed text-gray-600">{media.caption}</p>
          )}
        </div>
      </div>

      <section className="space-y-4">
        <SectionLabel>Details</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem label="Uploaded by" value={media.uploadedBy} icon={User} />
          <DetailItem label="Upload date" value={formatDate(media.uploadDate)} icon={Calendar} />
          <DetailItem label="Views" value={media.views?.toLocaleString()} icon={Eye} />
          <DetailItem label="Likes" value={media.likes?.toLocaleString()} icon={Heart} />
          {media.credits && <DetailItem label="Credits" value={media.credits} icon={User} />}
          {media.altText && <DetailItem label="Alt text" value={media.altText} icon={ImageIcon} />}
        </dl>
      </section>

      {media.tags && media.tags.length > 0 && (
        <section className="space-y-3">
          <SectionLabel>Tags</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {media.tags.map((tag, i) => (
              <span key={i} className={pillClass('neutral')}>{tag}</span>
            ))}
          </div>
        </section>
      )}

      {media.url && (
        <section className="space-y-2">
          <SectionLabel>URL</SectionLabel>
          <a
            href={media.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block break-all text-sm text-primary-600 underline hover:text-primary-700"
          >
            {media.url}
          </a>
        </section>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row">
        <Button type="button" variant="outline" size="lg" onClick={onClose} icon={X} fullWidth>
          Close
        </Button>
        <Button type="button" variant="primary" size="lg" icon={Pencil} onClick={onEdit} fullWidth>
          Edit media
        </Button>
      </div>
    </div>
  );
};

export default MediaDetails;
