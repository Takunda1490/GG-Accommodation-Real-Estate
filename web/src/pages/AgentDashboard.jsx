import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/admin/PageHeader';
import StatCard from '../components/admin/StatCard';
import DataTable from '../components/admin/DataTable';
import StatusBadge from '../components/admin/StatusBadge';
import ConfirmDialog from '../components/admin/ConfirmDialog';

export default function AgentDashboard() {
  const { success, error: toastError } = useToast();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiFetch('/api/properties/my');
        setProperties(Array.isArray(data) ? data : []);
      } catch (err) {
        toastError(err.message || 'Failed to load properties');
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

  const totalProperties = properties.length;
  const activeProperties = properties.filter((p) => p.status === 'Active').length;
  const rentedProperties = properties.filter((p) => p.status === 'Rented').length;
  const soldProperties = properties.filter((p) => p.status === 'Sold').length;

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
      key: 'actions',
      header: 'Actions',
      render: (p) => (
        <div className="flex gap-2">
          <Link
            to={`/agent/properties/${p.id}/edit`}
            className="px-3 py-1 text-sm bg-dark text-white rounded hover:bg-gray-800"
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={() => setPendingDelete({ id: p.id, title: p.title })}
            className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="Agent Dashboard" />
        <DataTable loading columns={[]} data={[]} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Agent Dashboard"
        subtitle="Manage your properties and leases."
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard label="Total Properties" value={totalProperties} icon="🏠" hint="All your listings" />
        <StatCard label="Active" value={activeProperties} icon="✅" hint="Available to rent or buy" />
        <StatCard label="Rented" value={rentedProperties} icon="🏢" hint="Currently leased" />
        <StatCard label="Sold" value={soldProperties} icon="💰" hint="Sold listings" />
      </div>

      <div className="flex justify-between items-center mb-6">
        <Link
          to="/agent/properties/new"
          className="px-4 py-2 bg-accent text-black font-medium rounded-lg hover:bg-accent-dark transition-colors"
        >
          + Add Property
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={properties}
        search={{
          placeholder: 'Search by title or type',
          text: (p) => `${p.title ?? ''} ${p.propertyType ?? ''}`,
        }}
        emptyText="No properties yet."
      />

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete property"
        message={
          pendingDelete
            ? `Permanently delete "${pendingDelete.title}"? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && applyDelete(pendingDelete.id)}
      />
    </div>
  );
}
