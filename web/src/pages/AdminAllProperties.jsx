import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/admin/PageHeader';
import DataTable from '../components/admin/DataTable';
import StatusBadge from '../components/admin/StatusBadge';
import ConfirmDialog from '../components/admin/ConfirmDialog';

export default function AdminAllProperties() {
  const { success, error: toastError } = useToast();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiFetch('/api/properties');
        setProperties(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || 'Failed to load properties');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const applyDelete = async (id) => {
    try {
      await apiFetch(`/api/properties/${id}`, { method: 'DELETE' });
      setProperties((prev) => prev.filter((p) => p.id !== id));
      success('Property deleted');
    } catch (err) {
      toastError(err.message || 'Failed to delete property');
    } finally {
      setPendingDelete(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="All Properties" />
        <DataTable loading columns={[]} data={[]} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="All Properties" />
        <div className="bg-white rounded-xl shadow border border-gray-200 p-8 text-center text-red-600">
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="mt-4 text-accent underline">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const statuses = ['All', 'Available', 'Rented', 'Sold'];
  const data =
    statusFilter === 'All'
      ? properties
      : properties.filter((p) => p.status === statusFilter);

  const columns = [
    {
      key: 'title',
      header: 'Title',
      sortable: true,
      render: (p) => <span className="font-medium text-dark">{p.title}</span>,
    },
    {
      key: 'propertyType',
      header: 'Type',
      sortable: true,
      render: (p) => <span className="text-gray-600 capitalize">{p.propertyType}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: 'price',
      header: 'Price',
      sortable: true,
      sortValue: (p) => p.price ?? 0,
      render: (p) => (
        <span className="text-dark font-medium">
          ${p.price?.toLocaleString() ?? '0.00'}
          {p.priceType === 'Rent' && <span className="text-gray-400 text-xs"> /mo</span>}
        </span>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      sortable: true,
      sortValue: (p) => p.address?.city ?? '',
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
      onChange={(e) => setStatusFilter(e.target.value)}
      aria-label="Filter by status"
      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
    >
      {statuses.map((s) => (
        <option key={s} value={s}>
          {s === 'All' ? 'All Statuses' : s}
        </option>
      ))}
    </select>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="All Properties"
        subtitle={`Manage all listings (${properties.length} total).`}
      />

      <DataTable
        columns={columns}
        data={data}
        search={{ placeholder: 'Search by title or city', text: (p) => `${p.title} ${p.address?.city ?? ''}` }}
        filter={filterNode}
        emptyText="No properties found."
      />

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete property"
        message={
          pendingDelete ? `Permanently delete "${pendingDelete.title}"? This cannot be undone.` : ''
        }
        confirmLabel="Delete"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && applyDelete(pendingDelete.id)}
      />
    </div>
  );
}