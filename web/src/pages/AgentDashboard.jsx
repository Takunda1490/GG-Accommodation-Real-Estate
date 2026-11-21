import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function AgentDashboard() {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch agent's properties
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        const res = await fetch('/api/properties/my', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setProperties(data);
        }
      } catch (err) {
        console.error('Failed to fetch properties:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  const handleCreateProperty = () => navigate('/agent/properties/new');
  const handleEditProperty = (id) => navigate(`/agent/properties/${id}/edit`);
  const handleDeleteProperty = async (id) => {
    if (!confirm('Delete this property?')) return;
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      await fetch(`/api/properties/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setProperties(properties.filter((p) => p.id !== id));
    } catch (err) {
      alert('Failed to delete property');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dark">Agent Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Welcome, {user?.email} ({role})
          </p>
        </div>
        <button
          onClick={handleCreateProperty}
          className="px-4 py-2 bg-accent text-black font-medium rounded-lg hover:bg-accent-dark transition-colors"
        >
          + Add Property
        </button>
      </div>

      {/* Properties Table */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-dark">Your Properties</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : properties.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No properties yet.{' '}
            <Link to="/agent/properties/new" className="text-accent hover:underline ml-2">
              Create your first property
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Title
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Price
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {properties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 font-medium text-dark">{prop.title}</td>
                    <td className="px-4 py-4 text-gray-600 capitalize">{prop.propertyType}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          prop.status === 'Available'
                            ? 'bg-green-100 text-green-800'
                            : prop.status === 'Rented'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {prop.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-dark font-medium">
                      {prop.priceType === 'Sale' ? '$' : '$'}
                      {prop.price.toLocaleString()}
                      {prop.priceType === 'Rent' && '/mo'}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditProperty(prop.id)}
                          className="px-3 py-1 text-sm bg-dark text-white rounded hover:bg-gray-800"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProperty(prop.id)}
                          className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Link
          to="/agent/properties/new"
          className="p-4 bg-white rounded-xl shadow border border-gray-200 hover:border-accent transition-colors"
        >
          <h3 className="font-semibold text-dark">Create Property</h3>
          <p className="text-sm text-gray-500 mt-1">List a new rental or sale property</p>
        </Link>
        <Link
          to="/agent/leases"
          className="p-4 bg-white rounded-xl shadow border border-gray-200 hover:border-accent transition-colors"
        >
          <h3 className="font-semibold text-dark">Manage Leases</h3>
          <p className="text-sm text-gray-500 mt-1">View and manage active leases</p>
        </Link>
        <button
          onClick={signOut}
          className="p-4 bg-white rounded-xl shadow border border-red-200 hover:border-red-400 transition-colors text-red-600"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
