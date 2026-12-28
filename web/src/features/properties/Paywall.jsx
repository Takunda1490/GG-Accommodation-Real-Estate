import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';

export default function Paywall({
  propertyId,
  accessFee,
  currency = 'USD',
  onPurchaseComplete,
  onDenied,
}) {
  const { session } = useAuth();
  const [form, setForm] = useState({ email: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleUnlock(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
      const res = await fetch(`${baseUrl}/api/listing-access/purchase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ propertyId, email: form.email, phone: form.phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Purchase failed');
      if (data.redirectUrl) window.location.href = data.redirectUrl;
      else onPurchaseComplete?.();
    } catch (err) {
      setError(err.message);
      onDenied?.();
    } finally {
      setLoading(false);
    }
  }

  const fee = Number(accessFee) || 0;
  return (
    <div className="py-8 px-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-dark mb-2">This property is paywalled</h1>
      <p className="text-gray-600 mb-6">
        Unlock for {fee.toLocaleString()} {currency}.
      </p>
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded">{error}</div>
      )}
      <form onSubmit={handleUnlock} className="space-y-4">
        <input
          type="email"
          required
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
        <input
          type="tel"
          required
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-3 bg-accent text-black font-medium rounded-lg disabled:opacity-50"
        >
          {loading ? 'Processing...' : `Unlock for ${fee.toLocaleString()} ${currency}`}
        </button>
      </form>
    </div>
  );
}
