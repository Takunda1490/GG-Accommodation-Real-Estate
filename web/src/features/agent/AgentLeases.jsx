import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { apiFetch } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import PageHeader from '../admin/PageHeader';
import DataTable from '../admin/DataTable';
import StatusBadge from '../admin/StatusBadge';

export default function AgentLeases() {
  const { error: toastError } = useToast();
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiFetch('/api/leases/my');
        const list = Array.isArray(data) ? data : [];
        setLeases(list);
      } catch (err) {
        toastError(err.message || 'Failed to load leases');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toastError]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="My Leases" />
        <DataTable loading columns={[]} data={[]} />
      </div>
    );
  }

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
        <span className="text-dark font-medium">${l.rentAmount?.toLocaleString() ?? '0.00'}</span>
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
          <Link
            to={`/agent/leases/${l.id}/edit`}
            className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Edit
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader title="My Leases" subtitle={`Leases assigned to you (${leases.length}).`} />

      <DataTable
        columns={columns}
        data={leases}
        search={{
          placeholder: 'Search by tenant or property',
          text: (l) => `${l.tenantName ?? ''} ${l.propertyTitle ?? ''}`,
        }}
        emptyText="No leases assigned to you."
      />
    </div>
  );
}
