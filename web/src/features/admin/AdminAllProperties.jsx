import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, qs } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import PageHeader from './PageHeader';
import DataTable from './DataTable';
import ConfirmDialog from './ConfirmDialog';

const PAGE_SIZE = 20;
const STATUSES = ['', 'Available', 'Pending', 'Rented', 'Sold'];
const EDITABLE_STATUSES = ['Available', 'Pending', 'Rented', 'Sold'];

export default function AdminAllProperties() {
  const { success, error: toastError } = useToast();

  const [properties, setProperties] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [pendingStatus, setPendingStatus] = useState(null); // { id, newStatus, title }

  const fetchProperties = useCallback(
    async ({ signal } = {}) => {
      setLoading(true);
      setError(null);
      try {
        const q = qs({ page, pageSize: PAGE_SIZE, status: statusFilter });
        const data = await apiFetch(`/api/properties/paged${q}`, { signal });
        const items = data?.items ?? [];
        const totalCount = data?.totalCount ?? 0;
        if (items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setProperties(items);
        setTotal(totalCount);
      } catch (err) {
        if (err.name === 'AbortError') return;
        const message = err.message || 'Failed to load properties';
        setError(message);
        toastError(message);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, statusFilter, toastError]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchProperties({ signal: controller.signal });
    return () => controller.abort();
  }, [fetchProperties]);

  const applyDelete = async (id) => {
    setPendingDelete(null);
    try {
      await apiFetch(`/api/properties/${id}`, { method: 'DELETE' });
      success('Property deleted');
      await fetchProperties();
    } catch (err) {
      toastError(err.message || 'Failed to delete property');
    }
  };

  const applyStatus = async (id, newStatus) => {
    setPendingStatus(null);
    try {
      await apiFetch(`/api/properties/${id}/status`, {
        method: 'PATCH',
        body: { status: newStatus },
      });
      success(`Property marked ${newStatus}`);
      await fetchProperties();
    } catch (err) {
      toastError(err.message || 'Failed to change status');
    }
  };

  const handleStatusChange = (p, newStatus) => {
    if (newStatus === p.status) return;
    setPendingStatus({
      id: p.id,
      newStatus,
      title: p.title,
    });
  };

  const columns = [
    {
      key: 'title',
      header: 'Title',
      render: (p) => <span className="font-medium text-dark">{p.title}</span>,
    },
    {
      key: 'listingType',
      header: 'Type',
      render: (p) => <span className="text-gray-600 capitalize">{p.listingType}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <select
          value={p.status}
          onChange={(e) => handleStatusChange(p, e.target.value)}
          aria-label={`Status for ${p.title}`}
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
      key: 'price',
      header: 'Price',
      render: (p) => (
        <span className="text-dark font-medium">
          ${p.price?.amount?.toLocaleString() ?? '0.00'}
        </span>
      ),
    },
    {
      key: 'paywall',
      header: 'Paywall',
      render: (p) =>
        p.isPaywalled ? (
          <span className="px-2 py-1 text-xs font-medium rounded-full bg-accent text-dark">
            🔒 ${p.accessFee?.toLocaleString() ?? '0.00'}
          </span>
        ) : (
          <span className="text-xs text-gray-400">Free</span>
        ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (p) => (
        <span className="text-gray-600">
          {p.address?.city}
          {p.address?.state ? `, ${p.address.state}` : ''}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) => (
        <div className="flex gap-2 flex-wrap">
          <Link
            to={`/properties/${p.id}`}
            className="px-3 py-1 text-sm bg-dark text-white rounded hover:bg-gray-800"
          >
            View
          </Link>
          <Link
            to={`/agent/properties/${p.id}/edit`}
            className="px-3 py-1 text-sm border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
          >
            Edit
          </Link>
          <button
            onClick={() => setPendingDelete({ id: p.id, title: p.title })}
            className="px-3 py-1 text-sm border border-red-200 text-red-600 rounded hover:bg-red-50"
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
      {STATUSES.map((s) => (
        <option key={s || 'all'} value={s}>
          {s === '' ? 'All Statuses' : s}
        </option>
      ))}
    </select>
  );

  if (error && properties.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="All Properties" />
        <div className="bg-white rounded-xl shadow border border-gray-200 p-8 text-center text-red-600">
          <p>{error}</p>
          <button onClick={() => fetchProperties()} className="mt-4 text-accent underline">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader title="All Properties" subtitle={`Manage all listings (${total} total).`} />

      <DataTable
        serverSide
        columns={columns}
        data={properties}
        loading={loading}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        onQueryChange={({ page: nextPage }) => setPage(nextPage)}
        filter={filterNode}
        emptyText="No properties found."
      />

      <ConfirmDialog
        open={!!pendingStatus}
        title="Change property status"
        message={
          pendingStatus
            ? `Change status for "${pendingStatus.title}" to ${pendingStatus.newStatus}?`
            : ''
        }
        confirmLabel="Change Status"
        danger={pendingStatus?.newStatus === 'Sold'}
        onCancel={() => setPendingStatus(null)}
        onConfirm={() => pendingStatus && applyStatus(pendingStatus.id, pendingStatus.newStatus)}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete property"
        danger
        message={
          pendingDelete ? `Permanently delete "${pendingDelete.title}"? This cannot be undone.` : ''
        }
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && applyDelete(pendingDelete.id)}
      />
    </div>
  );
}
