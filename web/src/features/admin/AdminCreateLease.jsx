import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { apiFetch } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';

const pick = (data) => (Array.isArray(data) ? data : (data?.items ?? []));

export default function AdminCreateLease() {
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [landlords, setLandlords] = useState([]);
  const [agents, setAgents] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    propertyId: '',
    tenantId: '',
    landlordId: '',
    agentId: '',
    startDate: '',
    endDate: '',
    monthlyRent: '',
    securityDeposit: '',
  });

  useEffect(() => {
    (async () => {
      try {
        const [props, tenantsRes, landlordsRes, agentsRes] = await Promise.all([
          apiFetch('/api/properties/paged?pageSize=100'),
          apiFetch('/api/users/paged?role=Tenant'),
          apiFetch('/api/users/paged?role=Landlord'),
          apiFetch('/api/users/paged?role=Agent'),
        ]);
        setProperties(pick(props).filter((p) => p.listingType === 'Rental'));
        setTenants(pick(tenantsRes));
        setLandlords(pick(landlordsRes));
        setAgents(pick(agentsRes));
      } catch (err) {
        toastError(err.message || 'Failed to load data');
      }
    })();
  }, [toastError]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.propertyId || !form.tenantId || !form.landlordId)
      return toastError('Select property, tenant, and landlord');
    if (!form.startDate || !form.endDate) return toastError('Pick start and end dates');
    setSubmitting(true);
    try {
      await apiFetch('/api/leases', {
        method: 'POST',
        body: {
          propertyId: form.propertyId,
          tenantId: form.tenantId,
          landlordId: form.landlordId,
          agentId: form.agentId || null,
          startDate: form.startDate,
          endDate: form.endDate,
          monthlyRent: { amount: Number(form.monthlyRent) || 0, currency: 'USD' },
          securityDeposit: { amount: Number(form.securityDeposit) || 0, currency: 'USD' },
        },
      });
      success('Lease created');
      navigate('/admin/leases');
    } catch (err) {
      toastError(err.message || 'Failed to create lease');
    } finally {
      setSubmitting(false);
    }
  };

  const sel = (name, label, opts) => (
    <div>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <select
        name={name}
        value={form[name]}
        onChange={handleChange}
        required
        className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
      >
        <option value="">Select...</option>
        {opts.map((u) => (
          <option key={u.id} value={u.id}>
            {u.fullName || u.email} ({u.email})
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dark">Create Lease</h1>
          <p className="text-gray-500 mt-1">Create a lease for any property</p>
        </div>
        <Link
          to="/admin/leases"
          className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
        >
          Back to Leases
        </Link>
      </div>
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow border border-gray-200 space-y-6"
      >
        {sel(
          'propertyId',
          'Property (rental)',
          properties.map((p) => ({ id: p.id, fullName: p.title, email: p.address?.city }))
        )}
        {sel('tenantId', 'Tenant', tenants)}
        {sel('landlordId', 'Landlord', landlords)}
        <div>
          <label className="block text-sm font-medium text-gray-700">Agent (optional)</label>
          <select
            name="agentId"
            value={form.agentId}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          >
            <option value="">None</option>
            {agents.map((u) => (
              <option key={u.id} value={u.id}>
                {u.fullName || u.email} ({u.email})
              </option>
            ))}
          </select>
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
            onClick={() => navigate('/admin/leases')}
            className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
