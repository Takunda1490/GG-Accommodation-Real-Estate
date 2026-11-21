import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function AdminDashboard() {
  const { user, role, signOut } = useAuth();
  const [properties, setProperties] = useState([]);
  const [leases, setLeases] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [pendingApprovals, setPendingApprovals] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch admin dashboard stats from the .NET API
  useEffect(() => {
    const fetchAdminData = async () => {
      let propsData = [];
      let leasesData = [];
      try {
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        const headers = { Authorization: `Bearer ${token}` };

        const [propsRes, leasesRes, notificationsRes] = await Promise.all([
          fetch('/api/properties', { headers }),
          fetch('/api/leases', { headers }),
          fetch('/api/notifications/unread/count', { headers }),
        ]);

        if (propsRes.ok) {
          propsData = await propsRes.json();
          setProperties(Array.isArray(propsData) ? propsData : []);
        }
        if (leasesRes.ok) {
          leasesData = await leasesRes.json();
          setLeases(Array.isArray(leasesData) ? leasesData : []);
        }
        if (notificationsRes.ok) {
          setPendingApprovals(await notificationsRes.json());
        }

        setTotalUsers(propsData.length);
      } catch (err) {
        console.error('Failed to fetch admin data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  const activeLeases = leases.filter((l) => l.status === 'Active').length;
  const totalProperties = properties.length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Welcome, {user?.email} ({role})
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Total Users</h3>
          <p className="text-3xl font-bold text-dark mt-2">{totalUsers}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Total Properties</h3>
          <p className="text-3xl font-bold text-dark mt-2">{totalProperties}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Active Leases</h3>
          <p className="text-3xl font-bold text-dark mt-2">{activeLeases}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Pending Approvals</h3>
          <p className="text-3xl font-bold text-accent mt-2">{pendingApprovals}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-dark mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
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
          <button
            onClick={signOut}
            className="px-4 py-2 border border-red-300 text-red-700 font-medium rounded-lg hover:bg-red-50 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Recent Activity Placeholder */}
      <div className="mt-8 bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-dark">Recent Activity</h2>
        </div>
        <div className="p-4 text-center text-gray-500">
          {loading
            ? 'Loading...'
            : properties.length === 0 && leases.length === 0
              ? 'No recent activity to display.'
              : 'Connect to API to fetch detailed activity.'}
        </div>
      </div>
    </div>
  );
}
