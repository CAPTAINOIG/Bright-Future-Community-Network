import { CalendarDays, DollarSign, Lightbulb, MapPin, Pencil, Users, X } from 'lucide-react';
import { Button } from '../../../components/ui';
import { DetailItem, pillClass, SectionLabel } from '../components/AdminUI';

const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || amount === '') return '—';
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(Number(amount));
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const statusTone = {
  Approved: 'success',
  'Under Review': 'warning',
  Pending: 'warning',
  Rejected: 'danger',
};

const priorityTone = { High: 'danger', Medium: 'warning', Low: 'neutral' };

const CommunityIdeaDetails = ({ idea, onEdit, onClose }) => {
  if (!idea) return null;

  return (
    <div className="space-y-6">
      <div className="rounded-[20px] border border-gray-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className={pillClass(statusTone[idea.feasibilityStatus] || 'neutral')}>
            {idea.feasibilityStatus || 'Pending'}
          </span>
          {idea.priority && (
            <span className={pillClass(priorityTone[idea.priority] || 'neutral')}>
              {idea.priority} priority
            </span>
          )}
          {idea.category && <span className={pillClass('neutral')}>{idea.category}</span>}
        </div>
        <h3 className="m-0 flex items-start gap-2 font-serif text-xl leading-snug text-gray-900">
          <Lightbulb size={20} className="mt-1 shrink-0 text-primary-600" />
          {idea.title || 'Untitled idea'}
        </h3>
      </div>

      <section className="space-y-4">
        <SectionLabel>Submission details</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
          <DetailItem icon={Users} label="Submitted by" value={idea.name} />
          <DetailItem icon={MapPin} label="Community" value={idea.community} />
          <DetailItem icon={Users} label="Beneficiaries" value={idea.beneficiary} />
          <DetailItem icon={DollarSign} label="Estimated budget" value={formatCurrency(idea.estimatedBudget)} />
        </dl>
      </section>

      <section className="space-y-3">
        <SectionLabel>Challenge / Problem</SectionLabel>
        <p className="m-0 whitespace-pre-line rounded-xl bg-gray-50 px-4 py-3 text-[15px] leading-relaxed text-gray-700">
          {idea.challenge || 'No challenge description provided.'}
        </p>
      </section>

      <section className="space-y-3">
        <SectionLabel>Proposed solution</SectionLabel>
        <p className="m-0 whitespace-pre-line rounded-xl bg-gray-50 px-4 py-3 text-[15px] leading-relaxed text-gray-700">
          {idea.solution || 'No proposed solution provided.'}
        </p>
      </section>

      <section className="space-y-4">
        <SectionLabel>Record</SectionLabel>
        <dl className="m-0 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
          <DetailItem icon={CalendarDays} label="Submitted" value={formatDate(idea.createdAt)} />
          <DetailItem icon={CalendarDays} label="Last updated" value={formatDate(idea.updatedAt)} />
        </dl>
      </section>

      <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row">
        <Button type="button" variant="outline" size="lg" onClick={onClose} icon={X} fullWidth>
          Close
        </Button>
        <Button type="button" variant="primary" size="lg" onClick={onEdit} icon={Pencil} fullWidth>
          Edit idea
        </Button>
      </div>
    </div>
  );
};

export default CommunityIdeaDetails;
