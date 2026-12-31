import { useCallback, useEffect, useState } from 'react';
import { apiFetch, qs } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import PageHeader from './PageHeader';
import StatCard from './StatCard';
import DataTable from './DataTable';
import StatusBadge from './StatusBadge';
import ConfirmDialog from './ConfirmDialog';

const STATUSES = ['All', 'Pending', 'Paid', 'Failed', 'Refunded', 'Overdue'];
const PAGE_SIZE = 20;

export default function AdminPayments() {
  const { success, error: toastError } = useToast();
  const [action, setAction] = useState(null); // { payment, type } or null
  const openAction = (payment, type) => setAction({ payment, type });

  const [payments, setPayments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [sort, setSort] = useState({ key: null, dir: 'asc' });

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  // Stats — separate call, decorative. Silent on failure (the list still works).
  const fetchStats = useCallback(async () => {
    try {
      const data = await apiFetch('/api/payments/stats');
      setStats(data);
    } catch (err) {
      console.error('Failed to load payment stats:', err);
    }
  }, []);

  const fetchPayments = useCallback(
    async ({ signal } = {}) => {
      setLoading(true);
      setError(null);
      try {
        const q = qs({
          page,
          pageSize: PAGE_SIZE,
          status: statusFilter,
          search: debouncedSearch,
          sort: sort.key,
          dir: sort.dir,
        });
        const data = await apiFetch(`/api/payments${q}`, { signal });
        const items = data?.items ?? [];
        const totalCount = data?.totalCount ?? 0;

        // Page emptied after a status filter change on a later page —
        // step back rather than rendering an empty page N.
        if (items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setPayments(items);
        setTotal(totalCount);
      } catch (err) {
        if (err.name === 'AbortError') return;
        const message = err.message || 'Failed to load payments';
        setError(message);
        toastError(message);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, statusFilter, debouncedSearch, toastError, sort.key, sort.dir]
  );

  const runAction = async () => {
    if (!action) return;
    const { payment, type } = action;
    setAction(null);
    try {
      if (type === 'paid') {
        await apiFetch(`/api/payments/${payment.id}/mark-paid`, {
          method: 'PATCH',
          body: { transactionId: `ADMIN-${Date.now()}`, paymentMethod: 'Admin-manual' },
        });
        success('Payment marked as paid');
      } else if (type === 'refund') {
        await apiFetch(`/api/payments/${payment.id}/refund`, {
          method: 'PATCH',
          body: { notes: 'Admin refund' },
        });
        success('Payment refunded');
      } else {
        await apiFetch(`/api/payments/${payment.id}/mark-failed`, {
          method: 'PATCH',
          body: { notes: 'Marked failed by admin' },
        });
        success('Payment marked as failed');
      }
      await fetchPayments();
    } catch (err) {
      toastError(err.message || 'Failed to update payment');
    }
  };

  const actionMeta = action
    ? action.type === 'paid'
      ? {
          title: 'Mark payment as paid',
          message: `Mark payment ${action.payment.id.slice(0, 8)} as paid?`,
          confirmLabel: 'Mark Paid',
        }
      : action.type === 'refund'
        ? {
            title: 'Refund payment',
            message: `Refund payment ${action.payment.id.slice(0, 8)}?`,
            confirmLabel: 'Refund',
          }
        : {
            title: 'Mark payment as failed',
            message: `Mark payment ${action.payment.id.slice(0, 8)} as failed?`,
            confirmLabel: 'Mark Failed',
          }
    : null;

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    const controller = new AbortController();
    fetchPayments({ signal: controller.signal });
    return () => controller.abort();
  }, [fetchPayments]);

  const columns = [
    {
      key: 'dueDate',
      header: 'Due',
      sortable: true,
      render: (p) => (
        <span className="text-dark">
          {p.dueDate ? new Date(p.dueDate).toLocaleDateString() : '—'}
        </span>
      ),
    },
    {
      key: 'paidDate',
      header: 'Paid',
      render: (p) => (
        <span className="text-gray-600">
          {p.paidDate ? new Date(p.paidDate).toLocaleDateString() : '—'}
        </span>
      ),
    },
    {
      key: 'period',
      header: 'Period',
      sortable: true,
      render: (p) => <span className="text-gray-600">{p.period || '—'}</span>,
    },
    {
      key: 'tenant',
      header: 'Tenant',
      render: (p) => (
        <span className="text-gray-600" title={p.tenantId}>
          {p.tenantName ?? (p.tenantId ? p.tenantId.slice(0, 8) : '—')}
        </span>
      ),
    },
    {
      key: 'property',
      header: 'Property',
      render: (p) => (
        <span className="text-gray-600" title={p.propertyId}>
          {p.propertyTitle ?? (p.propertyId ? p.propertyId.slice(0, 8) : '—')}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      sortable: true,
      render: (p) => (
        <span className="text-dark font-medium">${p.amount?.toLocaleString() ?? '0.00'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) => {
        const buttons = [];
        if (p.status === 'Pending' || p.status === 'Failed')
          buttons.push({
            key: 'paid',
            label: 'Mark Paid',
            type: 'paid',
            cls: 'bg-green-600 hover:bg-green-700',
          });
        if (p.status === 'Paid')
          buttons.push({
            key: 'refund',
            label: 'Refund',
            type: 'refund',
            cls: 'bg-red-600 hover:bg-red-700',
          });
        if (p.status === 'Pending')
          buttons.push({
            key: 'failed',
            label: 'Mark Failed',
            type: 'failed',
            cls: 'bg-amber-600 hover:bg-amber-700',
          });
        return (
          <div className="flex gap-2 flex-wrap">
            {buttons.map((b) => (
              <button
                key={b.key}
                type="button"
                onClick={() => openAction(p, b.type)}
                className={`px-3 py-1 text-sm font-medium text-white rounded ${b.cls}`}
              >
                {b.label}
              </button>
            ))}
          </div>
        );
      },
    },
    {
      key: 'paymentMethod',
      header: 'Method',
      render: (p) => <span className="text-gray-600">{p.paymentMethod || '—'}</span>,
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
        <option key={s} value={s === 'All' ? '' : s}>
          {s === 'All' ? 'All Statuses' : s}
        </option>
      ))}
    </select>
  );

  if (error && payments.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="Payments" />
        <div className="bg-white rounded-xl shadow border border-gray-200 p-8 text-center text-red-600">
          <p>{error}</p>
          <button onClick={() => fetchPayments()} className="mt-4 text-accent underline">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const counts = stats?.counts ?? {};

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader title="Payments" subtitle="All rent payments across tenants and leases." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          label="Total Paid"
          value={stats ? `$${stats.totalPaid.toLocaleString()}` : '—'}
          icon="💰"
          accent
          hint="Sum of completed payments"
        />
        <StatCard
          label="Pending"
          value={stats ? (counts.Pending ?? 0) : '—'}
          icon="⏳"
          hint="Awaiting payment"
        />
        <StatCard label="Paid" value={stats ? (counts.Paid ?? 0) : '—'} icon="✅" hint="Settled" />
        <StatCard
          label="Overdue"
          value={stats ? (counts.Overdue ?? 0) : '—'}
          icon="⚠️"
          hint="Past due date"
        />
      </div>

      <DataTable
        serverSide
        columns={columns}
        data={payments}
        loading={loading}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        query={search}
        onQueryChange={({ query, page: nextPage, sort: sortKey, dir }) => {
          setSearch(query);
          if (sortKey) setSort({ key: sortKey, dir });
          setPage(nextPage);
        }}
        search={{ placeholder: 'Search by tenant, property, period, tx id' }}
        filter={filterNode}
        emptyText="No payments found."
      />

      <ConfirmDialog
        open={!!action}
        title={actionMeta?.title}
        message={actionMeta?.message}
        confirmLabel={actionMeta?.confirmLabel}
        danger={action?.type === 'refund'}
        onConfirm={runAction}
        onCancel={() => setAction(null)}
      />
    </div>
  );
}
