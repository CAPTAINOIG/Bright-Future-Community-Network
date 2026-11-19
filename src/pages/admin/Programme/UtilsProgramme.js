export const statusOptions = ['Pending', 'Ongoing', 'Completed', 'Cancelled'];

export const statusTone = {
  Ongoing: 'success',
  Pending: 'warning',
  Completed: 'neutral',
  Cancelled: 'danger',
};

export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || amount === '') return '—';
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(Number(amount));
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const programmeTypeOptions = [
  'Seminar',
  'Training',
  'Workshop',
  'Conference',
  'Outreach',
  'Community Engagement',
  'Mentorship',
  'others',
];