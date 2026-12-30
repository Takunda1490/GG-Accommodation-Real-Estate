import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PropertyCard from './PropertyCard';
import propertyPlaceholder from '../../assets/img-1.jpg';
import { apiFetch, qs } from '../../shared/lib/api';

// 3 columns × 4 rows per page.
const PAGE_SIZE = 12;
const FILTER_DEBOUNCE_MS = 250;

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();

  // --- Page (URL-synced) ---
  const [page, setPage] = useState(() => {
    const p = parseInt(searchParams.get('page') ?? '1', 10);
    return Number.isFinite(p) && p > 0 ? p : 1;
  });

  // --- Filters (URL-synced) ---
  const [filters, setFilters] = useState({
    listingType: searchParams.get('listingType') || '',
    location: searchParams.get('location') || '',
    search: searchParams.get('search') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  });

  // --- Data ---
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Debounced snapshot — what actually gets sent to the API.
  // Typing in location/search doesn't fire a fetch per keystroke.
  const [debouncedFilters, setDebouncedFilters] = useState(filters);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedFilters(filters), FILTER_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [filters]);

  const fetchProperties = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const query = qs({
          page,
          pageSize: PAGE_SIZE,
          listingType: debouncedFilters.listingType,
          location: debouncedFilters.location,
          search: debouncedFilters.search,
          minPrice: debouncedFilters.minPrice,
          maxPrice: debouncedFilters.maxPrice,
        });
        const data = await apiFetch(`/api/properties/paged${query}`, { signal });
        const fetchedItems = data?.items ?? [];
        const fetchedTotal = data?.totalCount ?? 0;

        // Manual URL with an out-of-range page — fall back to page 1.
        if (fetchedItems.length === 0 && page > 1) {
          setPage(1);
          return;
        }
        setItems(fetchedItems);
        setTotalCount(fetchedTotal);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load properties');
        setItems([]);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, debouncedFilters],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchProperties(controller.signal);
    return () => controller.abort();
  }, [fetchProperties]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    setSearchParams(params);
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
    const params = new URLSearchParams(searchParams);
    if (newPage > 1) params.set('page', String(newPage));
    else params.delete('page');
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="py-8 px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-bold text-dark">Browse Properties</h1>
          {!loading && !error && (
            <p className="text-gray-500 mt-1 text-sm">
              {totalCount} {totalCount === 1 ? 'listing' : 'listings'}
              {totalPages > 1 ? ` · Page ${page} of ${totalPages}` : ''}
            </p>
          )}
        </div>
        <Link to="/">
          <button className="px-4 py-2 bg-dark text-white border border-gray-600 rounded-md hover:bg-gray-800 transition text-sm font-medium">
            ← Back to Home
          </button>
        </Link>
      </div>

      {/* Filters */}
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

      {/* Error banner */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => fetchProperties()}
            className="text-red-700 font-medium hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <p className="text-center text-muted py-8">Loading properties...</p>
      ) : items.length === 0 ? (
        <p className="text-center text-gray-500 py-8">
          No properties found matching your criteria.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((prop) => {
              const primaryImage =
                prop.images?.find((img) => img.isPrimary) ?? prop.images?.[0];
              const imageSrc = primaryImage?.imageUrl || propertyPlaceholder;

              return (
                <PropertyCard
                  key={prop.id}
                  variant="browse"
                  to={`/properties/${prop.id}`}
                  image={imageSrc}
                  title={prop.title}
                  price={prop.price?.amount ?? 0}
                  subtitle={`${prop.address?.city ?? ''}${
                    prop.address?.city && prop.address?.state ? ', ' : ''
                  }${prop.address?.state ?? ''}`}
                  stats={[
                    `🛏️ ${prop.bedrooms ?? '-'} bd`,
                    `🛁 ${prop.bathrooms ?? '-'} ba`,
                    `📐 ${prop.squareFeet ?? '-'} sqft`,
                  ]}
                  paywalled={prop.isPaywalled === true}
                  accessFee={prop.accessFee}
                  redacted={prop.isRedacted === true}
                />
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-between text-sm text-gray-600">
              <span>
                Page {page} of {totalPages} ({totalCount} total)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
