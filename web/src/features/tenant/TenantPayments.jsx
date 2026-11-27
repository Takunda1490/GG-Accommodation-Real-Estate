import { useAuth } from '../../features/auth/AuthContext';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../../shared/lib/supabase';

export default function TenantPayments() {
  const { user, role, signOut } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        const res = await fetch('/api/payments/my', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setPayments(Array.isArray(data) ? data : []);
        } else {
          setError(`Failed to load payments (${res.status})`);
        }
      } catch (err) {
        setError(err.message);
        console.error('Failed to fetch payments:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, [user?.id]);

  const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center text-gray-500">
        Loading payments...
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
          <h1 className="text-3xl font-bold text-dark">My Payments</h1>
          <p className="text-gray-500 mt-1">
            Payment history. Welcome, {user?.email} ({role})
          </p>
        </div>
        <Link
          to="/tenant/dashboard"
          className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Total Paid</h3>
          <p className="text-3xl font-bold text-dark mt-2">
            ${totalPaid.toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Payments</h3>
          <p className="text-3xl font-bold text-dark mt-2">{payments.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Pending</h3>
          <p className="text-3xl font-bold text-accent mt-2">
            {payments.filter((p) => p.status === 'Pending').length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-dark">
            Payment History ({payments.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Date
                </th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Property
                </th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Amount
                </th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Method
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 font-medium text-dark">
                    {new Date(p.createdAt ?? p.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-4 text-gray-600">
                    {p.propertyTitle ?? p.propertyId}
                  </td>
                  <td className="px-4 py-4 text-dark font-medium">
                    ${p.amount?.toLocaleString() ?? '0.00'}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        p.status === 'Paid'
                          ? 'bg-green-100 text-green-800'
                          : p.status === 'Pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-gray-600">
                    {p.paymentMethod ?? '—'}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                    No payments found.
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
