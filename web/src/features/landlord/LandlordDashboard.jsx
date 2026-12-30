import { useAuth } from '../../features/auth/AuthContext';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../../shared/lib/supabase';

export default function LandlordDashboard() {
  const { user, role, signOut } = useAuth();
  const [properties, setProperties] = useState([]);
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch landlord's properties and leases
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        const headers = { Authorization: `Bearer ${token}` };

        const [propsRes, leasesRes] = await Promise.all([
          fetch('/api/properties/my', { headers }),
          fetch('/api/leases/my', { headers }),
        ]);

        if (propsRes.ok) setProperties(await propsRes.json());
        if (leasesRes.ok) setLeases(await leasesRes.json());
      } catch (err) {
        console.error('Failed to fetch landlord data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalMonthlyIncome = leases
    .filter((l) => l.status === 'Active')
    .reduce((sum, l) => sum + (l.monthlyRent || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark">Landlord Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Welcome, {user?.email} ({role})
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Properties Owned</h3>
          <p className="text-3xl font-bold text-dark mt-2">{properties.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Active Leases</h3>
          <p className="text-3xl font-bold text-dark mt-2">
            {leases.filter((l) => l.status === 'Active').length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Monthly Income</h3>
          <p className="text-3xl font-bold text-accent mt-2">
            ${totalMonthlyIncome.toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Vacant Units</h3>
          <p className="text-3xl font-bold text-dark mt-2">
            {properties.filter((p) => p.status === 'Available').length}
          </p>
        </div>
      </div>

      {/* Properties Overview */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden mb-8">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-dark">Your Properties</h2>
          <Link
            to="/landlord/properties/new"
            className="px-3 py-1 text-sm bg-accent text-black rounded hover:bg-accent-dark"
          >
            + Add Property
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : properties.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No properties yet.{' '}
            <Link to="/landlord/properties/new" className="text-accent hover:underline ml-2">
              Add your first property
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Property
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Monthly Rent
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Current Tenant
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {properties.map((prop) => {
                  const lease = leases.find(
                    (l) => l.propertyId === prop.id && l.status === 'Active'
                  );
                  return (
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
                      <td className="px-4 py-4 text-dark">
                        {lease ? `$${lease.monthlyRent.toLocaleString()}/mo` : '—'}
                      </td>
                      <td className="px-4 py-4 text-gray-600">
                        {lease ? lease.tenantName : 'Vacant'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Active Leases */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-dark">Active Leases</h2>
        </div>

        {leases.filter((l) => l.status === 'Active').length === 0 ? (
          <div className="p-8 text-center text-gray-500">No active leases</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Property
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Tenant
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Monthly Rent
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Lease End
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {leases
                  .filter((l) => l.status === 'Active')
                  .map((lease) => (
                    <tr key={lease.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 font-medium text-dark">{lease.propertyTitle}</td>
                      <td className="px-4 py-4 text-gray-600">{lease.tenantName}</td>
                      <td className="px-4 py-4 text-dark">
                        ${lease.monthlyRent.toLocaleString()}/mo
                      </td>
                      <td className="px-4 py-4 text-gray-600">
                        {new Date(lease.endDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4">
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <Link
                          to={`/landlord/leases/${lease.id}/edit`}
                          className="text-accent hover:underline"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
