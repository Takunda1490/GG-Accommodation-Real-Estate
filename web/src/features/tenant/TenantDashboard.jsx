import { useAuth } from '../../features/auth/AuthContext';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../../shared/lib/supabase';

export default function TenantDashboard() {
  const { user, role, signOut } = useAuth();
  const [lease, setLease] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch tenant's active lease and payment history
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        const headers = { Authorization: `Bearer ${token}` };

        const [leaseRes, paymentsRes] = await Promise.all([
          fetch('/api/leases/my/active', { headers }),
          fetch('/api/payments/my', { headers }),
        ]);

        if (leaseRes.ok) setLease(await leaseRes.json());
        if (paymentsRes.ok) setPayments(await paymentsRes.json());
      } catch (err) {
        console.error('Failed to fetch tenant data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const nextPayment = payments.find((p) => p.status === 'Pending') || payments[0];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark">Tenant Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Welcome, {user?.email} ({role})
        </p>
      </div>

      {/* Active Lease Card */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-dark mb-4">Your Active Lease</h2>

          {loading ? (
            <div className="text-center text-gray-500">Loading...</div>
          ) : !lease ? (
            <div className="text-center text-gray-500 py-8">No active lease found.</div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Property</p>
                <p className="font-semibold text-dark">
                  {lease.propertyTitle ?? `Property ${lease.propertyId?.slice(0, 8)}`}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Monthly Rent</p>
                <p className="text-2xl font-bold text-accent">
                  ${lease.monthlyRent?.amount?.toLocaleString() ?? '—'}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Lease Period</p>
                <p className="font-semibold text-dark">
                  {new Date(lease.startDate).toLocaleDateString()} -{' '}
                  {new Date(lease.endDate).toLocaleDateString()}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg md:col-span-2">
                <p className="text-sm text-gray-500">Landlord</p>
                <p className="font-semibold text-dark">
                  {lease.landlordName ?? `Landlord ${lease.landlordId?.slice(0, 8)}`}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Status</p>
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                  {lease.status}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Next Payment Due */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-dark mb-4">Next Payment Due</h2>

          {nextPayment ? (
            <div className="grid gap-4 md:grid-cols-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Amount Due</p>
                <p className="text-2xl font-bold text-dark">
                  ${nextPayment.amount.toLocaleString()}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Due Date</p>
                <p className="font-semibold text-dark">
                  {new Date(nextPayment.dueDate).toLocaleDateString()}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Status</p>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    nextPayment.status === 'Pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : nextPayment.status === 'Paid'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                  }`}
                >
                  {nextPayment.status}
                </span>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <button className="w-full px-4 py-2 bg-accent text-black font-medium rounded-lg hover:bg-accent-dark transition-colors">
                  {nextPayment.status === 'Paid' ? 'View Receipt' : 'Pay Now'}
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 py-4">No upcoming payments</div>
          )}
        </div>
      </div>

      {/* Payment History */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-dark">Payment History</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : payments.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No payment history</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Period
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 text-gray-600">
                      {new Date(payment.paidDate || payment.dueDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 text-dark font-medium">
                      ${payment.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 text-gray-600">{payment.period}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          payment.status === 'Paid'
                            ? 'bg-green-100 text-green-800'
                            : payment.status === 'Pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {payment.status === 'Paid' && (
                        <button className="px-3 py-1 text-sm border border-gray-300 text-gray-700 rounded hover:bg-gray-50">
                          Receipt
                        </button>
                      )}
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
