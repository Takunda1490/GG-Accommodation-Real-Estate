import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import heroImg from '../../assets/hero.png';
import { useAuth } from '../../features/auth/AuthContext';
import { useCallback } from 'react';

export default function LeaseDetail() {
  const { id } = useParams();
  const [lease, setLease] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { session } = useAuth();

  // --- Fetch lease details from backend API ---
  const fetchLease = useCallback(async () => {
    if (!session?.access_token) {
      setLoading(false);
      return;
    }

    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
      const res = await fetch(`${baseUrl}/api/leases/${id}`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });
      if (!res.ok) {
        navigate('/browse');
        return;
      }
      const data = await res.json();
      setLease(data);
    } catch (err) {
      console.error('Failed to fetch lease:', err);
      navigate('/browse');
    } finally {
      setLoading(false);
    }
  },[id, session, navigate]);

  useEffect(() => {
    fetchLease();
  }, [fetchLease]);

  if (loading) return <p className="text-center text-gray-500 py-8">Loading lease...</p>;
  if (!lease) return null;

  return (
    <div className="py-8 px-4 max-w-5xl mx-auto">
      {/* Back to browse link */}
      <Link
        to="/browse"
        className="inline-flex items-center gap-2 mb-6 text-accent text-sm hover:underline"
      >
        ← Back to Browse
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left column: property reference */}
        <div>
          <div className="w-full h-64 bg-gray-100 rounded-lg overflow-hidden relative mb-4">
            <img src={heroImg} alt="Lease property" className="w-full h-full object-cover" />
          </div>
          <p className="text-dark font-medium mb-1">
            {lease.propertyTitle ?? `Property ${lease.propertyId?.slice(0, 8)}`}
          </p>
          <Link
            to={`/properties/${lease.propertyId}`}
            className="block text-accent text-sm font-medium hover:underline"
          >
            View Property Details →
          </Link>
        </div>

        {/* Right column: lease details */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-dark mb-4">Lease Agreement</h1>
          <p className="text-gray-600 mb-6 leading-relaxed">
            Lease details for the property listed above.
          </p>

          {/* Lease status */}
          <div className="mb-6">
            <span className="inline-block px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded-full">
              {lease.status?.charAt(0).toUpperCase() + lease.status?.slice(1) || 'Active'}
            </span>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg text-center border border-gray-200">
              <div className="text-xs text-gray-500">Monthly Rent</div>
              <div className="font-bold text-dark">
                ${lease.monthlyRent?.amount?.toLocaleString() || '—'}
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg text-center border border-gray-200">
              <div className="text-xs text-gray-500">Security Deposit</div>
              <div className="font-bold text-dark">
                ${lease.securityDeposit?.amount?.toLocaleString() || '—'}
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg text-center border border-gray-200">
              <div className="text-xs text-gray-500">Currency</div>
              <div className="font-bold text-dark">{lease.monthlyRent?.currency || 'USD'}</div>
            </div>
          </div>

          {/* Dates */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
            <div className="text-xs text-gray-500 mb-2">Lease Term</div>
            <p className="text-dark mb-0">
              {new Date(lease.startDate).toLocaleDateString()} —{' '}
              {new Date(lease.endDate).toLocaleDateString()}
            </p>
          </div>

          {/* Parties */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
            <div className="text-xs text-gray-500 mb-2">Parties</div>
            <p className="text-dark mb-1">Tenant: {lease.tenantName ?? lease.tenantId}</p>
            <p className="text-dark mb-1">Landlord: {lease.landlordName ?? lease.landlordId}</p>
            <p className="text-dark mb-0">Agent: {lease.agentName ?? lease.agentId ?? '—'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
