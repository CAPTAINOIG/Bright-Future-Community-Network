import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Reply, Send, X } from 'lucide-react';
import { Button, toast } from '../../../components/ui';
import { useReplyContact } from '../../../api/contact';

/**
 * Admin reply form for a contact message. Submitting posts the reply through the
 * contact API, which emails it back to the address the sender used.
 */
const ReplyMessageForm = ({ message, onClose, onSent }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { subject: '', body: '' },
  });
  const { mutateAsync: replyContact, isPending } = useReplyContact();

  useEffect(() => {
    if (message) reset({ subject: `Re: ${message.subject}`, body: '' });
  }, [message, reset]);

  const onSubmit = async (data) => {
    if (!message?._id) return;

    try {
      await replyContact({
        id: message._id,
        replySubject: data.subject.trim(),
        replyMessage: data.body.trim(),
      });
      toast.success(`Reply sent to ${message?.fullname || 'the sender'}.`);
      onSent?.();
      onClose?.();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Could not send your reply. Please try again.');
    }
  };

  const fieldClass = (name) =>
    `w-full h-12 px-4 rounded-xl border ${
      errors[name] ? 'border-red-400' : 'border-gray-300'
    } bg-white text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 focus:shadow-[0_0_0_4px_rgba(23,96,63,0.12)] transition`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="flex items-center gap-4 rounded-[20px] border border-gray-200 bg-white px-5 py-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-700" aria-hidden="true">
          <Reply size={20} strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="m-0 font-serif text-lg leading-snug text-gray-900">Reply to {message?.fullname || 'sender'}</p>
          <p className="m-0 mt-0.5 truncate text-[13px] text-gray-500">{message?.email}</p>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label htmlFor="reply-to" className="mb-2 block text-sm font-semibold text-gray-800">To</label>
          <input id="reply-to" value={message?.email || ''} readOnly className="w-full h-12 px-4 rounded-xl border border-gray-300 bg-gray-50 text-[15px] text-gray-500 focus:outline-none" />
        </div>

        <div>
          <label htmlFor="reply-subject" className="mb-2 block text-sm font-semibold text-gray-800">
            Subject <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            id="reply-subject"
            {...register('subject', { required: 'Required' })}
            className={fieldClass('subject')}
          />
          {errors.subject && (
            <span className="mt-1.5 block text-[13px] text-red-600" role="alert">{errors.subject.message}</span>
          )}
        </div>

        <div>
          <label htmlFor="reply-body" className="mb-2 block text-sm font-semibold text-gray-800">
            Message <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <textarea
            id="reply-body"
            rows={8}
            placeholder="Type your reply here..."
            {...register('body', { required: 'Required' })}
            className={`w-full min-h-[160px] px-4 py-3 rounded-xl border ${
              errors.body ? 'border-red-400' : 'border-gray-300'
            } bg-white text-[15px] leading-relaxed text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 focus:shadow-[0_0_0_4px_rgba(23,96,63,0.12)] transition resize-y`}
          />
          {errors.body && (
            <span className="mt-1.5 block text-[13px] text-red-600" role="alert">{errors.body.message}</span>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-6 sm:flex-row">
        <Button type="button" variant="secondary" size="lg" icon={X} onClick={onClose} fullWidth disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="lg" icon={Send} loading={isPending} fullWidth>
          Send reply
        </Button>
      </div>
    </form>
  );
};

export default ReplyMessageForm;
