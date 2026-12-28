import { useCallback, useEffect, useState } from 'react';
import { apiFetch, qs } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import PageHeader from './PageHeader';
import DataTable from './DataTable';

const PAGE_SIZE = 20;

export default function AdminNotifications() {
  const { error: toastError } = useToast();

  const [notifications, setNotifications] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNotifications = useCallback(
    async ({ signal } = {}) => {
      setLoading(true);
      setError(null);
      try {
        const q = qs({ page, pageSize: PAGE_SIZE });
        const data = await apiFetch(`/api/notifications/all${q}`, { signal });
        const items = data?.items ?? [];
        const totalCount = data?.totalCount ?? 0;
        if (items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setNotifications(items);
        setTotal(totalCount);
      } catch (err) {
        if (err.name === 'AbortError') return;
        const message = err.message || 'Failed to load notifications';
        setError(message);
        toastError(message);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, toastError]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchNotifications({ signal: controller.signal });
    return () => controller.abort();
  }, [fetchNotifications]);

  const columns = [
    {
      key: 'userId',
      header: 'User',
      render: (n) => (
        <span className="text-gray-600 font-mono text-xs" title={n.userId}>
          {n.userId?.slice(0, 8)}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (n) => (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
          {n.type}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Title',
      render: (n) => <span className="font-medium text-dark">{n.title}</span>,
    },
    {
      key: 'message',
      header: 'Message',
      render: (n) => (
        <span className="text-gray-600 text-sm line-clamp-2 max-w-md">{n.message}</span>
      ),
    },
    {
      key: 'isRead',
      header: 'Read',
      render: (n) =>
        n.isRead ? (
          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
            Read
          </span>
        ) : (
          <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
            Unread
          </span>
        ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (n) =>
        n.createdAt ? (
          <span className="text-gray-600 text-sm">{new Date(n.createdAt).toLocaleString()}</span>
        ) : (
          <span className="text-gray-400">—</span>
        ),
    },
  ];

  if (error && notifications.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="All Notifications" />
        <div className="bg-white rounded-xl shadow border border-gray-200 p-8 text-center text-red-600">
          <p>{error}</p>
          <button onClick={() => fetchNotifications()} className="mt-4 text-accent underline">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="All Notifications"
        subtitle={`All notifications sent across users (${total} total).`}
      />

      <DataTable
        serverSide
        columns={columns}
        data={notifications}
        loading={loading}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        onQueryChange={({ page: nextPage }) => setPage(nextPage)}
        emptyText="No notifications found."
      />
    </div>
  );
}
