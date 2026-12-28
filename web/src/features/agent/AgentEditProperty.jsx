import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { apiFetch } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';

export default function AgentEditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [property, setProperty] = useState(null);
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
    monthlyRent: '',
    securityDeposit: '',
    listPrice: '',
    isPaywalled: false,
    accessFee: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch(`/api/properties/${id}`);
        setProperty(data);
        const lt = data.listingType;
        const isRental = lt === 1 || lt === 'Rental' || lt === 'rental';
        setListingType(isRental ? 'Rental' : 'Sale');
        setForm({
          title: data.title ?? '',
          description: data.description ?? '',
          street: data.address?.street ?? '',
          city: data.address?.city ?? '',
          state: data.address?.state ?? '',
          zipCode: data.address?.zipCode ?? '',
          bedrooms: data.bedrooms ?? '',
          bathrooms: data.bathrooms ?? '',
          squareFeet: data.squareFeet ?? '',
          monthlyRent: data.monthlyRent ?? '',
          securityDeposit: data.securityDeposit ?? '',
          listPrice: data.listPrice ?? '',
          isPaywalled: data.isPaywalled ?? false,
          accessFee: data.accessFee ?? '',
        });
      } catch (err) {
        setError(err.message || 'Property not found');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isRental = listingType === 'Rental';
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
        bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
        squareFeet: form.squareFeet ? Number(form.squareFeet) : null,
        monthlyRent: Number(form.monthlyRent) || 0,
        securityDeposit: Number(form.securityDeposit) || 0,
        listPrice: Number(form.listPrice) || 0,
        isPaywalled: form.isPaywalled,
        accessFee: form.isPaywalled ? Number(form.accessFee) || 0 : 0,
      };

      await apiFetch(`/api/properties/${id}`, { method: 'PUT', body: payload });
      success('Property updated');
      navigate('/agent/dashboard');
    } catch (err) {
      toastError(err.message || 'Failed to update property');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center text-gray-500">
        Loading property...
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center text-red-600">
        <p>{error || 'Property not found'}</p>
        <Link to="/agent/dashboard" className="mt-4 text-accent underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dark">Edit Property</h1>
          <p className="text-gray-500 mt-1">{property.title}</p>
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
        <div className="text-sm text-gray-500">
          Listing type: <span className="font-medium text-dark">{listingType}</span>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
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
            disabled={saving}
            className="px-6 py-3 bg-dark text-white font-medium rounded-lg disabled:opacity-50 hover:bg-gray-800 transition-colors"
          >
            {saving ? 'Saving...' : 'Save Changes'}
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
