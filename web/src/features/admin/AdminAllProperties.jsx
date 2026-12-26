import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, qs } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import PageHeader from './PageHeader';
import DataTable from './DataTable';
import StatusBadge from './StatusBadge';
import ConfirmDialog from './ConfirmDialog';

const PAGE_SIZE = 20;
const STATUSES = ['', 'Available', 'Pending', 'Rented', 'Sold'];

export default function AdminAllProperties() {
  const { success, error: toastError } = useToast();

  const [properties, setProperties] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const fetchProperties = useCallback(
    async ({ signal } = {}) => {
      setLoading(true);
      setError(null);
      try {
        const q = qs({
          page,
          pageSize: PAGE_SIZE,
          status: statusFilter,
        });
        const data = await apiFetch(`/api/properties/paged${q}`, { signal });
        const items = data?.items ?? [];
        const totalCount = data?.totalCount ?? 0;

        // Deleting the last item on a page (or a page losing its rows to
        // a filter change) — step back one page instead of showing an
        // empty table on page N.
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
    [page, statusFilter, toastError],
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

  const columns = [
    {
      key: 'title',
      header: 'Title',
      render: (p) => <span className="font-medium text-dark">{p.title}</span>,
    },
    {
      key: 'propertyType',
      header: 'Type',
      render: (p) => (
        <span className="text-gray-600 capitalize">{p.listingType}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => <StatusBadge status={p.status} />,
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
        <div className="flex gap-2">
          <Link
            to={`/properties/${p.id}`}
            className="px-3 py-1 text-sm bg-dark text-white rounded hover:bg-gray-800"
          >
            View
          </Link>
          <button
            onClick={() => setPendingDelete({ id: p.id, title: p.title })}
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
          <button
            onClick={() => fetchProperties()}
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
        title="All Properties"
        subtitle={`Manage all listings (${total} total).`}
      />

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
        open={!!pendingDelete}
        title="Delete property"
        danger
        message={
          pendingDelete
            ? `Permanently delete "${pendingDelete.title}"? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && applyDelete(pendingDelete.id)}
      />
    </div>
  );
}
