import {
  Calendar,
  FileText,
  HeartHandshake,
  Image as ImageIcon,
  Pencil,
  Target,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { Button } from '../../../components/ui';
import { DetailItem, SectionLabel } from '../components/AdminUI';
import { getStatusBadge, formatDate, getProjectImages } from './utilsProjects';


const ProgressBar = ({ label, value, colorClass = 'bg-primary-600', railClass = 'bg-primary-100' }) => {
  const pct = Math.min(Math.max(Number(value) || 0, 0), 100);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-semibold tabular-nums text-gray-700">{pct}%</span>
      </div>
      <div className={`h-2 w-full overflow-hidden rounded-full ${railClass}`}>
        <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

const ProjectDetails = ({ project, onEdit, onClose }) => {
  if (!project) return null;
  const images = getProjectImages(project);

  return (
    <div className="space-y-6">
      <div className="rounded-[20px] border border-gray-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className={getStatusBadge(project.status)}>{project.status || 'Planning'}</span>
          <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600 ring-1 ring-inset ring-gray-200">
            {project.category || 'Other'}
          </span>
        </div>
        <h3 className="m-0 font-serif text-xl leading-snug text-gray-900">{project.title}</h3>
      </div>

      <section className="space-y-4">
        <SectionLabel>Project info</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem label="Project lead" value={project.projectLead} icon={User} />
          <DetailItem label="Start date" value={formatDate(project.startDate)} icon={Calendar} />
          <DetailItem label="End date" value={formatDate(project.endDate)} icon={Calendar} />
          <DetailItem
            label="Target beneficiaries"
            value={project.targetBeneficiaries?.toLocaleString?.() ?? '—'}
            icon={HeartHandshake}
          />
          <DetailItem label="Budget" value={project.budget != null ? `₦${project.budget.toLocaleString()}` : '—'} icon={Wallet} />
          <DetailItem label="Created" value={formatDate(project.createdAt)} icon={Calendar} />
        </dl>
      </section>

      <section className="space-y-4">
        <SectionLabel>Description</SectionLabel>
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <p className="m-0 flex gap-2 text-sm leading-relaxed text-gray-600">
            <FileText size={16} className="mt-0.5 shrink-0 text-gray-400" />
            <span>{project.description || 'No description provided.'}</span>
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <SectionLabel>Images</SectionLabel>
        {images.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((src, index) => (
              <a
                key={`${src}-${index}`}
                href={src}
                target="_blank"
                rel="noreferrer"
                className="group block overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
              >
                <img
                  src={src}
                  alt={`${project.title} ${index + 1}`}
                  loading="lazy"
                  className="h-28 w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </a>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 px-4 py-8 text-center">
            <ImageIcon size={22} className="text-gray-400" />
            <p className="m-0 text-sm text-gray-500">No images uploaded for this project yet.</p>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <SectionLabel>Progress</SectionLabel>
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <ProgressBar
            label="Overall progress"
            value={project.progress}
            colorClass={Number(project.progress) >= 100 ? 'bg-primary-700' : 'bg-primary-500'}
            railClass="bg-gray-100"
          />
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row">
        <Button type="button" variant="secondary" size="lg" onClick={onClose} icon={X} fullWidth>
          Close
        </Button>
        {onEdit && (
          <Button type="button" variant="primary" size="lg" icon={Pencil} onClick={onEdit} fullWidth>
            Edit project
          </Button>
        )}
      </div>
    </div>
  );
};

export default ProjectDetails;
