import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../shared/lib/api';
import PageHeader from './PageHeader';
import StatCard from './StatCard';
import StatusBadge from './StatusBadge';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const data = await apiFetch('/api/admin/stats', {
          signal: controller.signal,
        });
        setStats(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load stats');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="Admin Dashboard" />
        <div className="bg-white rounded-xl shadow border border-gray-200 p-8 text-center text-red-600">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const recentProperties = stats?.recentProperties ?? [];
  const recentLeases = stats?.recentLeases ?? [];

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Admin Dashboard"
        subtitle="System overview and quick access to management tools."
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          label="Total Users"
          value={loading ? '—' : (stats?.totalUsers ?? 0)}
          icon="♟"
          hint="Registered accounts"
        />
        <StatCard
          label="Total Properties"
          value={loading ? '—' : (stats?.totalProperties ?? 0)}
          icon="🏠"
          hint="All listings"
        />
        <StatCard
          label="Active Leases"
          value={loading ? '—' : (stats?.activeLeases ?? 0)}
          icon="📄"
          hint="Current leases"
        />
        <StatCard
          label="Unread Notifications"
          value={loading ? '—' : (stats?.unreadNotifications ?? 0)}
          accent
          icon="🔔"
          hint="Your unread items"
          to="/notifications"
        />
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <Link
          to="/admin/users"
          className="px-4 py-2 bg-accent text-black font-medium rounded-lg hover:bg-accent-dark transition-colors"
        >
          Manage Users
        </Link>
        <Link
          to="/admin/properties"
          className="px-4 py-2 bg-dark text-white font-medium rounded-lg hover:bg-gray-800 transition-colors"
        >
          All Properties
        </Link>
        <Link
          to="/admin/leases"
          className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          All Leases
        </Link>
      </div>

      {/* Recent lists */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent properties */}
        <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-dark">Recent Properties</h2>
            <Link to="/admin/properties" className="text-sm text-accent hover:underline">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : recentProperties.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No properties.</div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {recentProperties.map((p) => (
                <li key={p.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-dark truncate">{p.title}</p>
                    <p className="text-xs text-gray-500">
                      {p.address?.city}
                      {p.address?.state ? `, ${p.address.state}` : ''}
                    </p>
                  </div>
                  <StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent active leases */}
        <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-dark">Active Leases</h2>
            <Link to="/admin/leases" className="text-sm text-accent hover:underline">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : recentLeases.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No active leases.</div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {recentLeases.map((l) => (
                <li key={l.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-dark truncate">
                      {l.tenantName ?? l.tenantId?.slice(0, 8)}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {l.propertyTitle ?? l.propertyId?.slice(0, 8)}
                    </p>
                  </div>
                  <span className="text-dark font-medium whitespace-nowrap">
                    ${l.monthlyRent?.amount?.toLocaleString() ?? '0.00'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
