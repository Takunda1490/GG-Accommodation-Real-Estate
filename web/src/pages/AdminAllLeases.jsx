import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/admin/PageHeader';
import DataTable from '../components/admin/DataTable';
import StatusBadge from '../components/admin/StatusBadge';
import ConfirmDialog from '../components/admin/ConfirmDialog';

export default function AdminAllLeases() {
  const { success, error: toastError } = useToast();
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiFetch('/api/leases');
        setLeases(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || 'Failed to load leases');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const applyDelete = async (id) => {
    try {
      await apiFetch(`/api/leases/${id}`, { method: 'DELETE' });
      setLeases((prev) => prev.filter((l) => l.id !== id));
      success('Lease deleted');
    } catch (err) {
      toastError(err.message || 'Failed to delete lease');
    } finally {
      setPendingDelete(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="All Leases" />
        <DataTable loading columns={[]} data={[]} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="All Leases" />
        <div className="bg-white rounded-xl shadow border border-gray-200 p-8 text-center text-red-600">
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="mt-4 text-accent underline">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const statuses = ['All', 'Active', 'Expired'];
  const data = statusFilter === 'All' ? leases : leases.filter((l) => l.status === statusFilter);

  const columns = [
    {
      key: 'tenantName',
      header: 'Tenant',
      sortable: true,
      sortValue: (l) => l.tenantName ?? l.tenantId ?? '',
      render: (l) => <span className="font-medium text-dark">{l.tenantName ?? l.tenantId}</span>,
    },
    {
      key: 'propertyTitle',
      header: 'Property',
      sortable: true,
      sortValue: (l) => l.propertyTitle ?? l.propertyId ?? '',
      render: (l) => <span className="text-gray-600">{l.propertyTitle ?? l.propertyId}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (l) => <StatusBadge status={l.status} />,
    },
    {
      key: 'rentAmount',
      header: 'Rent',
      sortable: true,
      sortValue: (l) => l.rentAmount ?? 0,
      render: (l) => (
        <span className="text-dark font-medium">
          ${l.rentAmount?.toLocaleString() ?? '0.00'}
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
        title="All Leases"
        subtitle={`Manage all leases (${leases.length} total).`}
      />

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
        open={!!pendingDelete}
        title="Delete lease"
        message={pendingDelete ? `Permanently delete the lease for ${pendingDelete.label}?` : ''}
        confirmLabel="Delete"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && applyDelete(pendingDelete.id)}
      />
    </div>
  );
}