import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { apiFetch } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import { useAuth } from '../../features/auth/AuthContext';

export default function LandlordCreateLease() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    propertyId: '',
    tenantId: '',
    agentId: '',
    startDate: '',
    endDate: '',
    monthlyRent: '',
    securityDeposit: '',
  });

  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch('/api/properties/my');
        const list = Array.isArray(data) ? data : (data?.items ?? []);
        setProperties(list.filter((p) => p.listingType === 'Rental'));
      } catch (err) {
        toastError(err.message || 'Failed to load properties');
      }
    })();
  }, [toastError]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.id) return toastError('You must be signed in');
    const prop = properties.find((p) => p.id === form.propertyId);
    if (!prop) return toastError('Select a property');
    if (!form.tenantId) return toastError('Enter a tenant ID');
    if (!form.startDate || !form.endDate) return toastError('Pick start and end dates');
    setSubmitting(true);
    try {
      await apiFetch('/api/leases', {
        method: 'POST',
        body: {
          propertyId: form.propertyId,
          tenantId: form.tenantId,
          landlordId: user.id,
          agentId: form.agentId || null,
          startDate: form.startDate,
          endDate: form.endDate,
          monthlyRent: { amount: Number(form.monthlyRent) || 0, currency: 'USD' },
          securityDeposit: { amount: Number(form.securityDeposit) || 0, currency: 'USD' },
        },
      });
      success('Lease created');
      navigate('/landlord/dashboard');
    } catch (err) {
      toastError(err.message || 'Failed to create lease');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dark">Create Lease</h1>
          <p className="text-gray-500 mt-1">Lease a rental property to a tenant</p>
        </div>
        <Link
          to="/landlord/dashboard"
          className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
        >
          Back to Dashboard
        </Link>
      </div>
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow border border-gray-200 space-y-6"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700">Property (rental)</label>
          <select
            name="propertyId"
            value={form.propertyId}
            onChange={handleChange}
            required
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          >
            <option value="">Select a property</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} — {p.address?.city}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Tenant ID (GUID)</label>
          <input
            name="tenantId"
            value={form.tenantId}
            onChange={handleChange}
            placeholder="Tenant user GUID"
            required
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Agent ID (optional, GUID)
          </label>
          <input
            name="agentId"
            value={form.agentId}
            onChange={handleChange}
            placeholder="Assign an agent (optional)"
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          />
        </div>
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
            <label className="block text-sm font-medium text-gray-700">Monthly rent (USD)</label>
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
            <label className="block text-sm font-medium text-gray-700">
              Security deposit (USD)
            </label>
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
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 bg-dark text-white font-medium rounded-lg disabled:opacity-50 hover:bg-gray-800"
          >
            {submitting ? 'Creating...' : 'Create Lease'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/landlord/dashboard')}
            className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
