export const CATEGORY_OPTIONS = [
  'Education',
  'HealthCare',
  'Welfare',
  'Community Development',
  'Youth Empowerment',
  'Sport',
  'Women Empowerment',
  'Environment',
  'Infrastructure',
  'Food',
  'Shelter',
  'Other',
];

export const STATUS_OPTIONS = ['Planning', 'Fundraising', 'Active', 'Ongoing', 'On Hold', 'Completed', 'Cancelled'];

export const getStatusBadge = (status) => {
  const map = {
    Planning: { className: 'bg-gray-100 text-gray-600 ring-gray-200' },
    Fundraising: { className: 'bg-accent-50 text-accent-700 ring-accent-200' },
    Active: { className: 'bg-primary-50 text-primary-700 ring-primary-200' },
    Ongoing: { className: 'bg-primary-50 text-primary-700 ring-primary-200' },
    'On Hold': { className: 'bg-accent-50 text-accent-700 ring-accent-200' },
    Completed: { className: 'bg-gray-100 text-gray-600 ring-gray-200' },
    Cancelled: { className: 'bg-red-50 text-red-700 ring-red-200' },
  };
  return `inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full ring-1 ring-inset whitespace-nowrap ${map[status]?.className ?? 'bg-gray-100 text-gray-600 ring-gray-200'}`;
};

export const formatDate = (dateString) => (dateString ? new Date(dateString).toLocaleDateString() : '—');

export const getProjectImages = (project) =>
  (project?.images ?? [])
    .map((image) => (typeof image === 'string' ? image : image?.url))
    .filter(Boolean);
