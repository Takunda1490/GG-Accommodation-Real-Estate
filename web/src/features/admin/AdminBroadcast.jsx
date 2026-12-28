import { useState } from 'react';
import { apiFetch } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import PageHeader from './PageHeader';

const TYPES = [
  'General',
  'Welcome',
  'LeaseCreated',
  'PaymentReminder',
  'ExpiryNotice',
  'PropertyApproved',
  'PropertyRejected',
  'MaintenanceScheduled',
];
const ROLES = ['Agent', 'Admin', 'Landlord', 'Tenant'];

export default function AdminBroadcast() {
  const { success, error: toastError } = useToast();
  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'General',
    role: '',
  });
  const [sending, setSending] = useState(false);
  const [lastSent, setLastSent] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      toastError('Title and message are required');
      return;
    }
    setSending(true);
    try {
      const result = await apiFetch('/api/notifications/broadcast', {
        method: 'POST',
        body: {
          title: form.title.trim(),
          message: form.message.trim(),
          type: form.type,
          role: form.role || null,
        },
      });
      success(`Sent to ${result.sent} user${result.sent === 1 ? '' : 's'}`);
      setLastSent({ count: result.sent, audience: form.role || 'All Users' });
      setForm({ title: '', message: '', type: 'General', role: '' });
    } catch (err) {
      toastError(err.message || 'Failed to broadcast');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Broadcast Notification"
        subtitle="Send a notification to all users or a specific role."
      />

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl shadow border border-gray-200 space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            maxLength={200}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
          <textarea
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            rows={5}
            maxLength={2000}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Audience</label>
            <select
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="">All Users</option>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}s only
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={sending}
          className="w-full px-4 py-3 bg-accent text-black font-medium rounded-lg hover:bg-accent-dark disabled:opacity-50"
        >
          {sending ? 'Sending...' : 'Send Broadcast'}
        </button>

        {lastSent && (
          <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg p-3">
            Sent to {lastSent.count} user
            {lastSent.count === 1 ? '' : 's'} ({lastSent.audience}).
          </p>
        )}
      </form>
    </div>
  );
}
