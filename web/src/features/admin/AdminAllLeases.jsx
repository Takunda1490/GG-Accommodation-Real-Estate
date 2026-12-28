import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import PageHeader from './PageHeader';
import DataTable from './DataTable';
import ConfirmDialog from './ConfirmDialog';

const STATUSES = ['Active', 'Expired', 'Terminated'];

export default function AdminAllLeases() {
  const { success, error: toastError } = useToast();
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [pendingStatus, setPendingStatus] = useState(null); // { id, newStatus, label }
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchLeases = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/leases');
      setLeases(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load leases');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeases();
  }, [fetchLeases]);

  const applyDelete = async (id) => {
    setPendingDelete(null);
    try {
      await apiFetch(`/api/leases/${id}`, { method: 'DELETE' });
      success('Lease deleted');
      setLeases((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      toastError(err.message || 'Failed to delete lease');
    }
  };

  const applyStatus = async (id, newStatus) => {
    setPendingStatus(null);
    try {
      await apiFetch(`/api/leases/${id}/status`, {
        method: 'PATCH',
        body: { status: newStatus },
      });
      success(`Lease marked ${newStatus}`);
      await fetchLeases();
    } catch (err) {
      toastError(err.message || 'Failed to change status');
    }
  };

  const handleStatusChange = (l, newStatus) => {
    if (newStatus === l.status) return;
    setPendingStatus({
      id: l.id,
      newStatus,
      label: `${l.tenantName ?? l.tenantId?.slice(0, 8)} @ ${
        l.propertyTitle ?? l.propertyId?.slice(0, 8)
      }`,
    });
  };

  const columns = [
    {
      key: 'tenantName',
      header: 'Tenant',
      sortable: true,
      sortValue: (l) => l.tenantName ?? l.tenantId ?? '',
      render: (l) => (
        <span className="font-medium text-dark">{l.tenantName ?? l.tenantId?.slice(0, 8)}</span>
      ),
    },
    {
      key: 'propertyTitle',
      header: 'Property',
      sortable: true,
      sortValue: (l) => l.propertyTitle ?? l.propertyId ?? '',
      render: (l) => (
        <span className="text-gray-600">{l.propertyTitle ?? l.propertyId?.slice(0, 8)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (l) => (
        <select
          value={l.status}
          onChange={(e) => handleStatusChange(l, e.target.value)}
          aria-label={`Status for lease ${l.id}`}
          className="px-2 py-1 text-xs bg-gray-100 border border-gray-300 rounded focus:ring-2 focus:ring-accent outline-none"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'rentAmount',
      header: 'Rent',
      sortable: true,
      sortValue: (l) => l.monthlyRent?.amount ?? 0,
      render: (l) => (
        <span className="text-dark font-medium">
          ${l.monthlyRent?.amount?.toLocaleString() ?? '0.00'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (l) => (
        <div className="flex gap-2">
          <Link
            to={`/leases/${l.id}`}
            className="px-3 py-1 text-sm bg-dark text-white rounded hover:bg-gray-800"
          >
            View
          </Link>
          <button
            onClick={() =>
              setPendingDelete({
                id: l.id,
                label: `${l.tenantName ?? l.tenantId} @ ${l.propertyTitle ?? l.propertyId}`,
              })
            }
            className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  const filterNode = (
    <select
      value={statusFilter}
      onChange={(e) => setStatusFilter(e.target.value)}
      aria-label="Filter by status"
      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
    >
      {['All', ...STATUSES].map((s) => (
        <option key={s} value={s}>
          {s === 'All' ? 'All Statuses' : s}
        </option>
      ))}
    </select>
  );

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="All Leases" />
        <div className="bg-white rounded-xl shadow border border-gray-200 p-8 text-center text-red-600">
          <p>{error}</p>
          <button onClick={fetchLeases} className="mt-4 text-accent underline">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const data = statusFilter === 'All' ? leases : leases.filter((l) => l.status === statusFilter);

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader title="All Leases" subtitle={`Manage all leases (${leases.length} total).`} />

      <DataTable
        columns={columns}
        data={data}
        search={{
          placeholder: 'Search by tenant or property',
          text: (l) => `${l.tenantName ?? ''} ${l.propertyTitle ?? ''}`,
        }}
        filter={filterNode}
        emptyText="No leases found."
      />

      <ConfirmDialog
        open={!!pendingStatus}
        title="Change lease status"
        message={
          pendingStatus
            ? `Change status for ${pendingStatus.label} to ${pendingStatus.newStatus}?`
            : ''
        }
        confirmLabel="Change Status"
        danger={pendingStatus?.newStatus === 'Terminated'}
        onCancel={() => setPendingStatus(null)}
        onConfirm={() => pendingStatus && applyStatus(pendingStatus.id, pendingStatus.newStatus)}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete lease"
        danger
        message={pendingDelete ? `Permanently delete the lease for ${pendingDelete.label}?` : ''}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && applyDelete(pendingDelete.id)}
      />
    </div>
  );
}
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, qs } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import PageHeader from './PageHeader';
import DataTable from './DataTable';
import ConfirmDialog from './ConfirmDialog';

const PAGE_SIZE = 20;
const STATUSES = ['Active', 'Expired', 'Terminated'];
const EDITABLE_STATUSES = ['Active', 'Expired', 'Terminated'];

export default function AdminAllLeases() {
  const { success, error: toastError } = useToast();

  const [leases, setLeases] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [pendingStatus, setPendingStatus] = useState(null); // { id, newStatus, label }

  const fetchLeases = useCallback(
    async ({ signal } = {}) => {
      setLoading(true);
      setError(null);
      try {
        const q = qs({ page, pageSize: PAGE_SIZE, status: statusFilter });
        const data = await apiFetch(`/api/leases/paged${q}`, { signal });
        const items = data?.items ?? [];
        const totalCount = data?.totalCount ?? 0;
        if (items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setLeases(items);
        setTotal(totalCount);
      } catch (err) {
        if (err.name === 'AbortError') return;
        const message = err.message || 'Failed to load leases';
        setError(message);
        toastError(message);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, statusFilter, toastError],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchLeases({ signal: controller.signal });
    return () => controller.abort();
  }, [fetchLeases]);

  const applyDelete = async (id) => {
    setPendingDelete(null);
    try {
      await apiFetch(`/api/leases/${id}`, { method: 'DELETE' });
      success('Lease deleted');
      await fetchLeases();
    } catch (err) {
      toastError(err.message || 'Failed to delete lease');
    }
  };

  const applyStatus = async (id, newStatus) => {
    setPendingStatus(null);
    try {
      await apiFetch(`/api/leases/${id}/status`, {
        method: 'PATCH',
        body: { status: newStatus },
      });
      success(`Lease marked ${newStatus}`);
      await fetchLeases();
    } catch (err) {
      toastError(err.message || 'Failed to change status');
    }
  };

  const handleStatusChange = (l, newStatus) => {
    if (newStatus === l.status) return;
    setPendingStatus({
      id: l.id,
      newStatus,
      label: `${l.tenantName ?? l.tenantId?.slice(0, 8)} @ ${
        l.propertyTitle ?? l.propertyId?.slice(0, 8)
      }`,
    });
  };

  const columns = [
    {
      key: 'tenantName',
      header: 'Tenant',
      render: (l) => (
        <span className="font-medium text-dark">
          {l.tenantName ?? l.tenantId?.slice(0, 8)}
        </span>
      ),
    },
    {
      key: 'propertyTitle',
      header: 'Property',
      render: (l) => (
        <span className="text-gray-600">
          {l.propertyTitle ?? l.propertyId?.slice(0, 8)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (l) => (
        <select
          value={l.status}
          onChange={(e) => handleStatusChange(l, e.target.value)}
          aria-label={`Status for lease ${l.id}`}
          className="px-2 py-1 text-xs bg-gray-100 border border-gray-300 rounded focus:ring-2 focus:ring-accent outline-none"
        >
          {EDITABLE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'rent',
      header: 'Rent',
      render: (l) => (
        <span className="text-dark font-medium">
          ${l.monthlyRent?.amount?.toLocaleString() ?? '0.00'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (l) => (
        <div className="flex gap-2">
          <Link
            to={`/leases/${l.id}`}
            className="px-3 py-1 text-sm bg-dark text-white rounded hover:bg-gray-800"
          >
            View
          </Link>
          <button
            onClick={() =>
              setPendingDelete({
                id: l.id,
                label: `${l.tenantName ?? l.tenantId} @ ${
                  l.propertyTitle ?? l.propertyId
                }`,
              })
            }
            className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  const filterNode = (
    <select
      value={statusFilter}
      onChange={(e) => {
        setStatusFilter(e.target.value);
        setPage(1);
      }}
      aria-label="Filter by status"
      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
    >
      <option value="">All Statuses</option>
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );

  if (error && leases.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="All Leases" />
        <div className="bg-white rounded-xl shadow border border-gray-200 p-8 text-center text-red-600">
          <p>{error}</p>
          <button
            onClick={() => fetchLeases()}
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
        title="All Leases"
        subtitle={`Manage all leases (${total} total).`}
      />

      <DataTable
        serverSide
        columns={columns}
        data={leases}
        loading={loading}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        onQueryChange={({ page: nextPage }) => setPage(nextPage)}
        filter={filterNode}
        emptyText="No leases found."
      />

      <ConfirmDialog
        open={!!pendingStatus}
        title="Change lease status"
        message={
          pendingStatus
            ? `Change status for ${pendingStatus.label} to ${pendingStatus.newStatus}?`
            : ''
        }
        confirmLabel="Change Status"
        danger={pendingStatus?.newStatus === 'Terminated'}
        onCancel={() => setPendingStatus(null)}
        onConfirm={() =>
          pendingStatus &&
          applyStatus(pendingStatus.id, pendingStatus.newStatus)
        }
      />

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete lease"
        danger
        message={
          pendingDelete
            ? `Permanently delete the lease for ${pendingDelete.label}?`
            : ''
        }
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && applyDelete(pendingDelete.id)}
      />
    </div>
  );
}
