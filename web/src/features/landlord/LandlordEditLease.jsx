import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { apiFetch } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';

export default function LandlordEditLease() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [lease, setLease] = useState(null);
  const [form, setForm] = useState({
    startDate: '',
    endDate: '',
    monthlyRent: '',
    securityDeposit: '',
    currency: 'USD',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch(`/api/leases/${id}`);
        setLease(data);
        setForm({
          startDate: data.startDate ? data.startDate.substring(0, 10) : '',
          endDate: data.endDate ? data.endDate.substring(0, 10) : '',
          monthlyRent: data.monthlyRent?.amount ?? '',
          securityDeposit: data.securityDeposit?.amount ?? '',
          currency: data.monthlyRent?.currency ?? 'USD',
        });
      } catch (err) {
        setError(err.message || 'Lease not found');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.startDate || !form.endDate) return toastError('Pick start and end dates');
    setSaving(true);
    try {
      await apiFetch(`/api/leases/${id}/terms`, {
        method: 'PUT',
        body: {
          startDate: form.startDate,
          endDate: form.endDate,
          monthlyRent: { amount: Number(form.monthlyRent) || 0, currency: form.currency },
          securityDeposit: { amount: Number(form.securityDeposit) || 0, currency: form.currency },
        },
      });
      success('Lease terms updated');
      navigate('/landlord/leases');
    } catch (err) {
      toastError(err.message || 'Failed to update lease terms');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center text-gray-500">Loading lease...</div>
    );
  }

  if (error || !lease) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center text-red-600">
        <p>{error || 'Lease not found'}</p>
        <Link to="/landlord/leases" className="mt-4 text-accent underline">
          Back to Leases
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dark">Edit Lease</h1>
          <p className="text-gray-500 mt-1">
            {lease.tenantName ?? lease.tenantId} @ {lease.propertyTitle ?? lease.propertyId}
          </p>
        </div>
        <Link
          to="/landlord/leases"
          className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
        >
          Back to Leases
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow border border-gray-200 space-y-6"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Start date</label>
            <input
              name="startDate"
              type="date"
              value={form.startDate}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">End date</label>
            <input
              name="endDate"
              type="date"
              value={form.endDate}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Monthly rent</label>
            <input
              name="monthlyRent"
              type="number"
              min="0"
              value={form.monthlyRent}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Security deposit</label>
            <input
              name="securityDeposit"
              type="number"
              min="0"
              value={form.securityDeposit}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Currency</label>
          <select
            name="currency"
            value={form.currency}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          >
            <option value="USD">USD</option>
            <option value="ZWL">ZWL</option>
          </select>
        </div>
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-dark text-white font-medium rounded-lg disabled:opacity-50 hover:bg-gray-800"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/landlord/leases')}
            className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
