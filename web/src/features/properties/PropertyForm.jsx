export default function PropertyForm({
  property = {},
  listingType = 'Rental',
  onSubmit,
  loading = false,
  error = null,
  disabled = false,
}) {
  const handleChange = (e, setField) => {
    const { name, value } = e.target;
    setField((prev) => ({ ...prev, [name]: value }));
  };

  const handleNestedChange = (e, section, key, setField) => {
    const { value } = e.target;
    setField((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: value },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(e);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Listing Type
          </label>
          <select
            name="listingType"
            value={listingType}
            onChange={(e) => {
              if (property.setListingType) property.setListingType(e.target.value);
            }}
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            disabled={disabled}
          >
            <option value="Rental">Rental</option>
            <option value="Sales">Sales</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Title</label>
          <input
            name="title"
            defaultValue={property.title ?? ''}
            placeholder="e.g. Modern 2BR Apartment"
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            disabled={disabled}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Price</label>
          <input
            name="price"
            type="number"
            defaultValue={property.price ?? ''}
            placeholder="0"
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            disabled={disabled}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Property Type
          </label>
          <input
            name="propertyType"
            defaultValue={property.propertyType ?? ''}
            placeholder="e.g. Apartment, House, Condo"
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            disabled={disabled}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Bedrooms
          </label>
          <input
            name="bedrooms"
            type="number"
            defaultValue={property.bedrooms ?? ''}
            placeholder="0"
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            disabled={disabled}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Bathrooms
          </label>
          <input
            name="bathrooms"
            type="number"
            defaultValue={property.bathrooms ?? ''}
            placeholder="0"
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            disabled={disabled}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Square Feet
          </label>
          <input
            name="squareFeet"
            type="number"
            defaultValue={property.squareFeet ?? ''}
            placeholder="0"
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            disabled={disabled}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Street</label>
          <input
            name="street"
            defaultValue={property.address?.street ?? ''}
            placeholder="123 Main St"
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            disabled={disabled}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">City</label>
          <input
            name="city"
            defaultValue={property.address?.city ?? ''}
            placeholder="Seattle"
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            disabled={disabled}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">State</label>
          <input
            name="state"
            defaultValue={property.address?.state ?? ''}
            placeholder="WA"
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            disabled={disabled}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Zip Code
          </label>
          <input
            name="zipCode"
            defaultValue={property.address?.zipCode ?? ''}
            placeholder="98101"
            className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
            disabled={disabled}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          name="description"
          defaultValue={property.description ?? ''}
          rows={4}
          placeholder="Describe the property..."
          className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-accent outline-none"
          disabled={disabled}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          defaultChecked={property.status === 'Available' ?? true}
          onChange={(e) => {
            if (property.setIsAvailable) property.setIsAvailable(e.target.checked);
          }}
          className="rounded text-accent focus:ring-accent"
          disabled={disabled}
        />
        <label className="text-sm text-gray-700">Available for listing</label>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={loading || disabled}
          className="px-6 py-3 bg-dark text-white font-medium rounded-lg disabled:opacity-50 hover:bg-gray-800 transition-colors"
        >
          {loading ? 'Saving...' : 'Save Property'}
        </button>
      </div>
    </form>
  );
}
