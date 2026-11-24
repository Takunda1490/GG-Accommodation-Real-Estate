import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import PageHeader from '../components/admin/PageHeader';
import StatCard from '../components/admin/StatCard';
import StatusBadge from '../components/admin/StatusBadge';

export default function AdminDashboard() {
  const [properties, setProperties] = useState([]);
  const [leases, setLeases] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch admin dashboard stats from the .NET API.
  // Bug fixes:
  //  - "Total Users" now reflects GET /api/users (was property count).
  //  - "Pending Approvals" is relabeled "Unread Notifications" — the
  //    /api/notifications/unread/count endpoint returns the current admin's
  //    unread count, not a system-wide approvals queue.
  useEffect(() => {
    const load = async () => {
      try {
        const [propsData, leasesData, usersData, unreadData] = await Promise.all([
          apiFetch('/api/properties').catch(() => []),
          apiFetch('/api/leases').catch(() => []),
          apiFetch('/api/users').catch(() => []),
          apiFetch('/api/notifications/unread/count').catch(() => 0),
        ]);
        setProperties(Array.isArray(propsData) ? propsData : []);
        setLeases(Array.isArray(leasesData) ? leasesData : []);
        setTotalUsers(Array.isArray(usersData) ? usersData.length : 0);
        setUnreadCount(typeof unreadData === 'number' ? unreadData : 0);
      } catch (err) {
        console.error('Failed to fetch admin data:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const activeLeases = leases.filter((l) => l.status === 'Active').length;
  const totalProperties = properties.length;

  const recentProperties = properties.slice(0, 5);
  const recentLeases = leases
    .filter((l) => l.status === 'Active')
    .slice(0, 5);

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
          value={loading ? '—' : totalUsers}
          icon="♟"
          hint="Registered accounts"
        />
        <StatCard
          label="Total Properties"
          value={loading ? '—' : totalProperties}
          icon="🏠"
          hint="All listings"
        />
        <StatCard
          label="Active Leases"
          value={loading ? '—' : activeLeases}
          icon="📄"
          hint={`of ${leases.length} total`}
        />
        <StatCard
          label="Unread Notifications"
          value={loading ? '—' : unreadCount}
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

      {/* Recent lists (real data, no new endpoints) */}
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
                      {l.tenantName ?? l.tenantId}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {l.propertyTitle ?? l.propertyId}
                    </p>
                  </div>
                  <span className="text-dark font-medium whitespace-nowrap">
                    ${l.rentAmount?.toLocaleString() ?? '0.00'}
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