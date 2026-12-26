import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { apiFetch } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import { useAuth } from '../../features/auth/AuthContext';

export default function AgentCreateProperty() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const [listingType, setListingType] = useState('Rental');
  const [form, setForm] = useState({
    title: '',
    description: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    bedrooms: '',
    bathrooms: '',
    squareFeet: '',
    // rental-only
    monthlyRent: '',
    securityDeposit: '',
    // sales-only
    listPrice: '',
    // paywall
    isPaywalled: false,
    accessFee: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.id) {
      toastError('You must be signed in');
      return;
    }
    setLoading(true);
    try {
      const isRental = listingType === 'Rental';
      const endpoint = isRental ? '/api/properties/rental' : '/api/properties/sales';
      const priceAmount = isRental ? Number(form.monthlyRent) || 0 : Number(form.listPrice) || 0;

      const payload = {
        title: form.title,
        description: form.description || null,
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          zipCode: form.zipCode,
        },
        price: { amount: priceAmount, currency: 'USD' },
        // Agent creates properties they manage — landlordId defaults to
        // self as a placeholder. Admin can reassign later if needed.
        landlordId: user.id,
        agentId: user.id,
        bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
        squareFeet: form.squareFeet ? Number(form.squareFeet) : null,
        isPaywalled: form.isPaywalled,
        accessFee: form.isPaywalled ? Number(form.accessFee) || 0 : 0,
        ...(isRental
          ? {
              monthlyRent: Number(form.monthlyRent) || 0,
              securityDeposit: Number(form.securityDeposit) || 0,
            }
          : {
              listPrice: Number(form.listPrice) || 0,
            }),
      };

      await apiFetch(endpoint, { method: 'POST', body: payload });
      success('Property created');
      navigate('/agent/dashboard');
    } catch (err) {
      toastError(err.message || 'Failed to create property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dark">Create {listingType} Property</h1>
          <p className="text-gray-500 mt-1">List a new property</p>
        </div>
        <Link
          to="/agent/dashboard"
          className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow border border-gray-200 space-y-6"
      >
        {/* Listing type toggle */}
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium text-gray-700">Listing Type</label>
          <select
            value={listingType}
            onChange={(e) => setListingType(e.target.value)}
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          >
            <option value="Rental">Rental</option>
            <option value="Sale">Sale</option>
          </select>
        </div>

        {/* Title + Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Modern 2BR Apartment"
            required
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          />
        </div>

        {/* Address */}
        <div className="grid gap-4 md:grid-cols-2">
          <input
            name="street"
            value={form.street}
            onChange={handleChange}
            placeholder="Street"
            className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          />
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="City"
            className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          />
          <input
            name="state"
            value={form.state}
            onChange={handleChange}
            placeholder="State"
            className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          />
          <input
            name="zipCode"
            value={form.zipCode}
            onChange={handleChange}
            placeholder="Zip Code"
            className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          />
        </div>

        {/* Core stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <input
            name="bedrooms"
            type="number"
            value={form.bedrooms}
            onChange={handleChange}
            placeholder="Bedrooms"
            className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          />
          <input
            name="bathrooms"
            type="number"
            value={form.bathrooms}
            onChange={handleChange}
            placeholder="Bathrooms"
            className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          />
          <input
            name="squareFeet"
            type="number"
            value={form.squareFeet}
            onChange={handleChange}
            placeholder="Square Feet"
            className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          />
        </div>

        {/* Rental vs Sales fields */}
        {listingType === 'Rental' ? (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Monthly Rent (USD)</label>
              <input
                name="monthlyRent"
                type="number"
                value={form.monthlyRent}
                onChange={handleChange}
                required
                className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Security Deposit (USD)
              </label>
              <input
                name="securityDeposit"
                type="number"
                value={form.securityDeposit}
                onChange={handleChange}
                required
                className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
              />
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700">List Price (USD)</label>
            <input
              name="listPrice"
              type="number"
              value={form.listPrice}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            />
          </div>
        )}

        {/* Paywall */}
        <div className="border-t border-gray-200 pt-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isPaywalled"
              checked={form.isPaywalled}
              onChange={handleChange}
              className="rounded text-accent focus:ring-accent"
            />
            <span className="text-sm font-medium text-gray-700">
              Paywalled — require payment to view details
            </span>
          </label>
          {form.isPaywalled && (
            <div className="mt-3">
              <label className="block text-sm font-medium text-gray-700">Access Fee (USD)</label>
              <input
                name="accessFee"
                type="number"
                value={form.accessFee}
                onChange={handleChange}
                required
                className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
              />
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-dark text-white font-medium rounded-lg disabled:opacity-50 hover:bg-gray-800 transition-colors"
          >
            {loading ? 'Creating...' : 'Create Property'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/agent/dashboard')}
            className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
