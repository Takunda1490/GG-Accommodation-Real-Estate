import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import heroImg from '../../assets/hero.png';
import { useAuth } from '../../features/auth/AuthContext';
import Paywall from './Paywall';

export default function PropertyDetail() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [access, setAccess] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { session } = useAuth();

  useEffect(() => {
    fetchData();
  }, [id, session]);

  async function fetchData() {
    if (!session?.access_token) {
      setLoading(false);
      return;
    }
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
      const headers = { Authorization: `Bearer ${session.access_token}` };

      // 1. Access check first — always 200 for a known property.
      const accessRes = await fetch(`${baseUrl}/api/listing-access/check/${id}`, { headers });
      if (!accessRes.ok) {
        navigate('/browse');
        return;
      }
      const accessData = await accessRes.json();
      setAccess(accessData);

      // 2. Only fetch the property if it's accessible (non-paywalled or paid).
      if (!accessData.isPaywalled || accessData.hasAccess) {
        const res = await fetch(`${baseUrl}/api/properties/${id}`, { headers });
        if (!res.ok) {
          navigate('/browse');
          return;
        }
        setProperty(await res.json());
      }
    } catch (err) {
      console.error('Failed to load property:', err);
      navigate('/browse');
    } finally {
      setLoading(false);
    }
  }

  // --- Loading ---
  if (loading) return <p className="text-center text-gray-500 py-8">Loading property...</p>;

  // --- Anonymous visitor ---
  if (!session?.access_token) {
    return (
      <div className="py-12 px-4 max-w-5xl mx-auto text-center">
        <h1 className="text-2xl font-bold text-dark mb-3">Sign in to view this property</h1>
        <p className="text-gray-600 mb-6">
          Create an account or sign in to see full details and contact the agent.
        </p>
        <Link
          to="/login"
          className="inline-block px-6 py-3 bg-dark text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
        >
          Sign In
        </Link>
      </div>
    );
  }

  // --- Paywalled without access — show purchase UI ---
  if (access?.isPaywalled && !access.hasAccess) {
    return (
      <div className="py-8 px-4 max-w-5xl mx-auto">
        <Link
          to="/browse"
          className="inline-flex items-center gap-2 mb-6 text-accent text-sm hover:underline"
        >
          ← Back to Browse
        </Link>
        <Paywall
          propertyId={id}
          accessFee={access.accessFee}
          currency={access.currency || 'USD'}
          onPurchaseComplete={() => fetchData()}
          onDenied={() => navigate('/browse')}
        />
      </div>
    );
  }

  if (!property) return null;

  const listingTypeLabel =
    property.listingType === 1 || property.listingType === 'Rental'
      ? 'Rental'
      : property.listingType === 0 || property.listingType === 'Sale'
        ? 'Sale'
        : String(property.listingType ?? '');

  // --- Gallery images from API (fallback to local placeholder) ---
  const apiImages = (property.images || [])
    .slice()
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((img) => img.imageUrl)
    .filter(Boolean);
  const images = apiImages.length > 0 ? apiImages : [heroImg];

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
        {/* Left column: image gallery */}
        <div>
          <div className="w-full h-64 bg-gray-100 rounded-lg overflow-hidden relative mb-4">
            <img src={images[0]} alt={property.title} className="w-full h-full object-cover" />
          </div>
          <div className="flex gap-2">
            {images.map((img, i) => (
              <div key={i} className="flex-1 h-16 bg-gray-100 rounded-md overflow-hidden">
                <img src={img} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Right column: property details */}
        <div>
          <span className="text-xs uppercase tracking-wider text-accent font-semibold">
            {listingTypeLabel}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-dark mb-4">{property.title}</h1>
          <p className="text-gray-600 mb-6 leading-relaxed">
            {property.description || 'No description available.'}
          </p>

          {/* Price */}
          <div className="mb-6">
            <span className="text-2xl md:text-3xl font-bold text-price">
              {property.price?.amount
                ? `$${property.price.amount.toLocaleString()}`
                : 'Price on request'}
              {listingTypeLabel === 'Rental' && property.price?.amount ? '/mo' : ''}
            </span>
          </div>

          {/* Quick stats (beds, baths, sqft) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg text-center border border-gray-200">
              <div className="text-xs text-gray-500">Bedrooms</div>
              <div className="font-bold text-dark">{property.bedrooms}</div>
            </div>
            <div className="bg-white p-4 rounded-lg text-center border border-gray-200">
              <div className="text-xs text-gray-500">Bathrooms</div>
              <div className="font-bold text-dark">{property.bathrooms}</div>
            </div>
            <div className="bg-white p-4 rounded-lg text-center border border-gray-200">
              <div className="text-xs text-gray-500">Square Feet</div>
              <div className="font-bold text-dark">{property.squareFeet}</div>
            </div>
          </div>

          {/* Address */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
            <div className="text-xs text-gray-500 mb-2">Address</div>
            <p className="text-dark mb-0">
              {property.address?.street}, {property.address?.city}, {property.address?.state}{' '}
              {property.address?.zipCode}
            </p>
          </div>

          {/* Contact agent button */}
          <div className="mb-6">
            <h3 className="text-sm font-bold text-dark mb-2 uppercase tracking-wider">
              Contact Agent
            </h3>
            <button className="w-full py-3 bg-dark text-white rounded-[30px] font-semibold hover:bg-gray-800 transition text-lg">
              Contact Agent
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
