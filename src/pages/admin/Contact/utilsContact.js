import { Archive, CheckCircle2, Eye, Inbox } from 'lucide-react';
import { pillClass } from '../components/AdminUI';

export const messageStatusBadge = (status) => {
  const tones = { Unread: 'warning', Read: 'neutral', Replied: 'success', Archived: 'neutral' };
  return pillClass(tones[status] || 'neutral');
};

/* Clickable status menu (mirrors the Volunteer page pattern). */
export const contactStatusMenu = [
  { value: 'Unread', label: 'Mark as unread', icon: Inbox },
  { value: 'Read', label: 'Mark as read', icon: Eye },
  { value: 'Replied', label: 'Mark as replied', icon: CheckCircle2 },
  { value: 'Archived', label: 'Archive', icon: Archive },
];

export const messagePriorityBadge = (priority) => {
  const tones = { High: 'danger', Medium: 'warning', Low: 'neutral' };
  return pillClass(tones[priority] || 'neutral');
};

export const formatMessageDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  const diffInHours = (Date.now() - date.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 24) {
    return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  if (diffInHours < 168) {
    return date.toLocaleDateString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
