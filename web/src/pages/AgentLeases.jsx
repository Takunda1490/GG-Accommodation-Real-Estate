import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function AgentLeases() {
  const { user, role, signOut } = useAuth();
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLeases = async () => {
      try {
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        const res = await fetch('/api/leases', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : [];
          setLeases(list.filter((l) => l.agentId === user?.id || l.agentId === null));
        } else {
          setError(`Failed to load leases (${res.status})`);
        }
      } catch (err) {
        setError(err.message);
        console.error('Failed to fetch leases:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeases();
  }, [user?.id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center text-gray-500">
        Loading leases...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center text-red-600">
        <p>{error}</p>
        <button
          onClick={() => setError(null)}
          className="mt-4 text-accent underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dark">My Leases</h1>
          <p className="text-gray-500 mt-1">
            Leases assigned to you. Welcome, {user?.email} ({role})
          </p>
        </div>
        <Link
          to="/agent/dashboard"
          className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-dark">Leases ({leases.length})</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Tenant
                </th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Property
                </th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Rent
                </th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {leases.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 font-medium text-dark">
                    {l.tenantName ?? l.tenantId}
                  </td>
                  <td className="px-4 py-4 text-gray-600">
                    {l.propertyTitle ?? l.propertyId}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        l.status === 'Active'
                          ? 'bg-green-100 text-green-800'
                          : l.status === 'Expired'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {l.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-dark font-medium">
                    ${l.rentAmount?.toLocaleString() ?? '0.00'}
                  </td>
                  <td className="px-4 py-4">
                    <Link
                      to={`/leases/${l.id}`}
                      className="px-3 py-1 text-sm bg-dark text-white rounded hover:bg-gray-800"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
              {leases.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                    No leases assigned to you.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
