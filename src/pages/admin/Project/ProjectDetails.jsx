import {
  Calendar,
  HeartHandshake,
  Pencil,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { Button } from '../../../components/ui';
import { DetailItem, SectionLabel } from '../components/AdminUI';

const getStatusBadge = (status) => {
  const map = {
    Planning: 'bg-gray-100 text-gray-600 ring-gray-200',
    Fundraising: 'bg-accent-50 text-accent-700 ring-accent-200',
    Active: 'bg-primary-50 text-primary-700 ring-primary-200',
    'On Hold': 'bg-accent-50 text-accent-700 ring-accent-200',
    Completed: 'bg-gray-100 text-gray-600 ring-gray-200',
    Cancelled: 'bg-red-50 text-red-700 ring-red-200',
  };
  return `inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full ring-1 ring-inset whitespace-nowrap ${map[status] ?? 'bg-gray-100 text-gray-600 ring-gray-200'}`;
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const ProgressBar = ({ label, value, max, colorClass = 'bg-primary-600', railClass = 'bg-primary-100' }) => {
  const pct = Math.round((value / Math.max(max || 1, 1)) * 100);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-semibold tabular-nums text-gray-700">{pct}%</span>
      </div>
      <div className={`h-2 w-full overflow-hidden rounded-full ${railClass}`}>
        <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
    </div>
  );
};

const ProjectDetails = ({ project, onEdit, onClose }) => {
  if (!project) return null;

  return (
    <div className="space-y-6">
      <div className="rounded-[20px] border border-gray-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className={getStatusBadge(project.status)}>{project.status}</span>
          <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600 ring-1 ring-inset ring-gray-200">
            {project.category}
          </span>
        </div>
        <h3 className="m-0 font-serif text-xl leading-snug text-gray-900">{project.title}</h3>
      </div>

      <section className="space-y-4">
        <SectionLabel>Project info</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem label="Project lead" value={project.lead} icon={User} />
          <DetailItem label="Start date" value={formatDate(project.startDate)} icon={Calendar} />
          <DetailItem label="End date" value={formatDate(project.endDate)} icon={Calendar} />
          <DetailItem
            label="Beneficiaries"
            value={`${project.beneficiaries?.toLocaleString()} / ${project.targetBeneficiaries?.toLocaleString()}`}
            icon={HeartHandshake}
          />
          <DetailItem label="Budget" value={`₦${project.budget?.toLocaleString()}`} icon={Wallet} />
          <DetailItem label="Raised" value={`₦${project.raised?.toLocaleString()}`} icon={Wallet} />
        </dl>
      </section>

      <section className="space-y-4">
        <SectionLabel>Progress</SectionLabel>
        <div className="space-y-4">
          <ProgressBar
            label="Funding"
            value={project.raised}
            max={project.budget}
            colorClass="bg-primary-600"
            railClass="bg-primary-100"
          />
          <ProgressBar
            label="Beneficiaries reached"
            value={project.beneficiaries}
            max={project.targetBeneficiaries}
            colorClass="bg-accent-300"
            railClass="bg-accent-50"
          />
          <ProgressBar
            label="Overall progress"
            value={project.progress}
            max={100}
            colorClass={project.progress >= 100 ? 'bg-primary-700' : 'bg-primary-500'}
            railClass="bg-gray-100"
          />
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row">
        <Button type="button" variant="outline" size="lg" onClick={onClose} icon={X} fullWidth>
          Close
        </Button>
        <Button type="button" variant="primary" size="lg" icon={Pencil} onClick={onEdit} fullWidth>
          Edit project
        </Button>
      </div>
    </div>
  );
};

export default ProjectDetails;
