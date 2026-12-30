import { useCallback, useEffect, useState } from 'react';
import { apiFetch, qs } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import PageHeader from './PageHeader';
import DataTable from './DataTable';

const PAGE_SIZE = 20;

export default function AdminAuditLog() {
  const { error: toastError } = useToast();

  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const fetchLogs = useCallback(
    async ({ signal } = {}) => {
      setLoading(true);
      setError(null);
      try {
        const q = qs({ page, pageSize: PAGE_SIZE, search: debouncedSearch });
        const data = await apiFetch(`/api/admin/audit${q}`, { signal });
        const items = data?.items ?? [];
        const totalCount = data?.totalCount ?? 0;
        if (items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setLogs(items);
        setTotal(totalCount);
      } catch (err) {
        if (err.name === 'AbortError') return;
        const message = err.message || 'Failed to load audit log';
        setError(message);
        toastError(message);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, debouncedSearch, toastError]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchLogs({ signal: controller.signal });
    return () => controller.abort();
  }, [fetchLogs]);

  const columns = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (l) =>
        l.timestamp ? (
          <span className="text-gray-600 text-sm whitespace-nowrap">
            {new Date(l.timestamp).toLocaleString()}
          </span>
        ) : (
          <span className="text-gray-400">—</span>
        ),
    },
    {
      key: 'entityType',
      header: 'Entity',
      render: (l) => (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
          {l.entityType}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (l) => (
        <span className="font-medium text-dark">{l.action}</span>
      ),
    },
    {
      key: 'entityId',
      header: 'Entity ID',
      render: (l) => (
        <span
          className="text-gray-500 font-mono text-xs"
          title={l.entityId}
        >
          {l.entityId?.slice(0, 8)}
        </span>
      ),
    },
    {
      key: 'performedByEmail',
      header: 'Performed By',
      render: (l) => (
        <span className="text-gray-600" title={l.performedByUserId}>
          {l.performedByEmail}
        </span>
      ),
    },
    {
      key: 'details',
      header: 'Details',
      render: (l) => (
        <span className="text-gray-500 text-sm line-clamp-2 max-w-md">
          {l.details || '—'}
        </span>
      ),
    },
  ];

  if (error && logs.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="Audit Log" />
        <div className="bg-white rounded-xl shadow border border-gray-200 p-8 text-center text-red-600">
          <p>{error}</p>
          <button
            onClick={() => fetchLogs()}
            className="mt-4 text-accent underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Audit Log"
        subtitle={`Privileged actions across the system (${total} entries).`}
      />

      <DataTable
        serverSide
        columns={columns}
        data={logs}
        loading={loading}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        query={search}
        onQueryChange={({ query, page: nextPage }) => {
          setSearch(query);
          setPage(nextPage);
        }}
        search={{ placeholder: 'Search entity, action, or email' }}
        emptyText="No audit entries found."
      />
    </div>
  );
}
