import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PropertyCard from './PropertyCard';
import propertyPlaceholder from '../../assets/img-1.jpg';
import { useAuth } from '../../features/auth/AuthContext';

export default function Browse() {
  // --- Read URL search params to initialize filter state ---
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const { session } = useAuth();

  // --- Filter state (synced with URL query params) ---
  const [filters, setFilters] = useState({
    listingType: searchParams.get('listingType') || '',
    location: searchParams.get('location') || '',
    search: searchParams.get('search') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  });

  // --- Fetch properties whenever filters or session changes ---
  useEffect(() => {
    fetchProperties();
  }, [filters, session]);

  async function fetchProperties() {
    try {
      const params = new URLSearchParams();
      if (filters.listingType) params.set('listingType', filters.listingType);
      if (filters.location) params.set('location', filters.location);
      if (filters.search) params.set('search', filters.search);
      if (filters.minPrice) params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);

      // The list endpoint is AllowAnonymous — no auth gate. Still send the
      // token when present (harmless; future-proofs auth-aware filtering).
      const headers = {};
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }

      const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
      const res = await fetch(`${baseUrl}/api/properties?${params}`, { headers });
      if (!res.ok) {
        setProperties([]);
        return;
      }
      const data = await res.json();
      setProperties(data || []);
    } catch (err) {
      console.error('Failed to fetch properties:', err);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }

  // --- Update a single filter key, sync with URL, and refetch ---
  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    setSearchParams(params);
  };

  return (
    <div className="py-8 px-4">
      {/* Page header with back button */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8">
        <h1 className="text-4xl font-bold text-dark">Browse Properties</h1>
        <Link to="/">
          <button className="px-4 py-2 bg-dark text-white border border-gray-600 rounded-md hover:bg-gray-800 transition text-sm font-medium">
            ← Back to Home
          </button>
        </Link>
      </div>

      {/* Filter controls (type, location, search, min price, max price) */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div>
          <label className="block text-xs text-muted mb-1">Type</label>
          <select
            value={filters.listingType}
            onChange={(e) => handleFilterChange('listingType', e.target.value)}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-accent text-sm"
          >
            <option value="">All</option>
            <option value="Rental">Rental</option>
            <option value="Sale">Sale</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Location</label>
          <input
            type="text"
            placeholder="City, State"
            value={filters.location}
            onChange={(e) => handleFilterChange('location', e.target.value)}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-accent text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Search</label>
          <input
            type="text"
            placeholder="Title, description..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-accent text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Min Price</label>
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => handleFilterChange('minPrice', e.target.value)}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-accent text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Max Price</label>
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-accent text-sm"
          />
        </div>
      </div>

      {/* Properties list or loading/empty state */}
      {loading ? (
        <p className="text-center text-muted py-8">Loading properties...</p>
      ) : properties.length === 0 ? (
        <p className="text-center text-gray-500 py-8">
          No properties found matching your criteria.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map((prop) => {
            const primaryImage = prop.images?.find((img) => img.isPrimary) ?? prop.images?.[0];
            const imageSrc = primaryImage?.imageUrl || propertyPlaceholder;

            return (
              <PropertyCard
                key={prop.id}
                variant="browse"
                to={`/properties/${prop.id}`}
                image={imageSrc}
                title={prop.title}
                price={prop.price?.amount ?? 0}
                subtitle={`${prop.address?.city ?? ''}${prop.address?.city && prop.address?.state ? ', ' : ''}${prop.address?.state ?? ''}`}
                stats={[
                  `🛏️ ${prop.bedrooms ?? '-'} bd`,
                  `🛁 ${prop.bathrooms ?? '-'} ba`,
                  `📐 ${prop.squareFeet ?? '-'} sqft`,
                ]}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
