import { useAuth } from '../../features/auth/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../../shared/lib/api';

export default function TenantPayments() {
  const { user, role } = useAuth();
  const location = useLocation();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [payTarget, setPayTarget] = useState(null);
  const [payForm, setPayForm] = useState({ email: '', phone: '' });
  const [paying, setPaying] = useState(false);

  const loadPayments = useCallback(async () => {
    try {
      const data = await apiFetch('/api/payments/my');
      setPayments(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  // After Paynow redirects back, refetch so the list reflects the new status.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('payment') === 'return') {
      loadPayments();
    }
  }, [loadPayments, window.location.search]);

  const openPay = (p) => {
    setPayForm({ email: user?.email || '', phone: '' });
    setPayTarget(p);
  };

  const submitPay = async (e) => {
    e.preventDefault();
    if (!payTarget) return;
    setPaying(true);
    try {
      const data = await apiFetch(`/api/payments/${payTarget.id}/pay`, {
        method: 'POST',
        body: { paymentId: payTarget.id, email: payForm.email, phone: payForm.phone },
      });
      if (data?.success && data.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else {
        // No redirect (shouldn't happen on success) — just refresh.
        setPayTarget(null);
        await loadPayments();
      }
    } catch (err) {
      alert(err.message || 'Failed to start payment');
    } finally {
      setPaying(false);
    }
  };

  const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center text-gray-500">
        Loading payments...
      </div>
    );
  }

  if (error && payments.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center text-red-600">
        <p>{error}</p>
        <button onClick={() => loadPayments()} className="mt-4 text-accent underline">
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

      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Total Paid</h3>
          <p className="text-3xl font-bold text-dark mt-2">${totalPaid.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Payments</h3>
          <p className="text-3xl font-bold text-dark mt-2">{payments.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Pending</h3>
          <p className="text-3xl font-bold text-accent mt-2">
            {payments.filter((p) => p.status === 'Pending' || p.status === 'Overdue').length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-dark">Payment History ({payments.length})</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Property</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Method</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Pay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 font-medium text-dark">
                    {new Date(p.createdAt ?? p.dueDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-4 text-gray-600">{p.propertyTitle ?? p.propertyId}</td>
                  <td className="px-4 py-4 text-dark font-medium">
                    ${p.amount?.toLocaleString() ?? '0.00'}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        p.status === 'Paid'
                          ? 'bg-green-100 text-green-800'
                          : p.status === 'Pending' || p.status === 'Overdue'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-gray-600">{p.paymentMethod ?? '—'}</td>
                  <td className="px-4 py-4">
                    {(p.status === 'Pending' || p.status === 'Overdue') && (
                      <button
                        type="button"
                        onClick={() => openPay(p)}
                        className="px-3 py-1 text-sm font-medium text-white bg-accent rounded-lg hover:bg-accent-dark transition-colors"
                      >
                        Pay Now
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                    No payments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {payTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-semibold text-dark">Pay Rent</h2>
            <p className="text-sm text-gray-600 mt-1">
              {payTarget.period ?? ''} · ${payTarget.amount?.toLocaleString() ?? '0.00'} · due{' '}
              {new Date(payTarget.dueDate).toLocaleDateString()}
            </p>
            <form onSubmit={submitPay} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  required
                  value={payForm.email}
                  onChange={(e) => setPayForm((f) => ({ ...f, email: e.target.value }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone</label>
                <input
                  type="tel"
                  required
                  value={payForm.phone}
                  onChange={(e) => setPayForm((f) => ({ ...f, phone: e.target.value }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPayTarget(null)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paying}
                  className="px-4 py-2 bg-dark text-white font-medium rounded-lg disabled:opacity-50"
                >
                  {paying ? 'Redirecting...' : 'Continue to Paynow'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
