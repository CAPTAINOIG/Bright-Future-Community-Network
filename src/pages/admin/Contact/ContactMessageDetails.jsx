import { Archive, Clock, Mail, Phone, Reply, Trash2 } from 'lucide-react';
import { Button } from 'antd';
import { SectionLabel, pillClass } from '../components/AdminUI';
import { formatMessageDate, messagePriorityBadge, messageStatusBadge } from './utilsContact';

const ContactMessageDetails = ({ message, onReply, onArchive, onDelete, onClose }) => {
  if (!message) return null;

  const initials = (message.fullname || '')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';

  return (
    <div className="space-y-6">
      <header className="flex items-start gap-4 border-b border-gray-100 pb-5">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary-50 font-semibold text-primary-700">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <h4 className="m-0 text-[15px] font-semibold text-gray-900">{message.fullname}</h4>
          <div className="mt-1.5 space-y-1 text-sm text-gray-500">
            <p className="m-0 flex items-center gap-2">
              <Mail size={14} />
              {message.email}
            </p>
            {message.phone && (
              <p className="m-0 flex items-center gap-2">
                <Phone size={14} />
                {message.phone}
              </p>
            )}
            <p className="m-0 flex items-center gap-2">
              <Clock size={14} />
              Received {formatMessageDate(message.createdAt)}
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <span className={messageStatusBadge(message.status)}>{message.status}</span>
        <span className={messagePriorityBadge(message.priority)}>{message.priority}</span>
        {message.category && <span className={pillClass('neutral')}>{message.category}</span>}
      </div>

      <section className="space-y-3">
        <SectionLabel>Subject</SectionLabel>
        <p className="m-0 font-serif text-lg leading-snug text-gray-900">{message.subject}</p>
      </section>

      <section className="space-y-3">
        <SectionLabel>Message</SectionLabel>
        <p className="m-0 rounded-xl bg-gray-50 p-4 text-[15px] leading-relaxed text-gray-700">{message.message}</p>
      </section>

      <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-5">
        <Button type="primary" shape="round" icon={<Reply size={15} />} onClick={() => onReply?.(message)}>
          Reply
        </Button>
        <Button shape="round" icon={<Archive size={15} />} onClick={() => onArchive?.(message)} disabled={message.status === 'Archived'}>
          Archive
        </Button>
        <Button danger shape="round" icon={<Trash2 size={15} />} onClick={() => onDelete?.(message)}>
          Delete
        </Button>
        <Button type="text" shape="round" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
};

export default ContactMessageDetails;
