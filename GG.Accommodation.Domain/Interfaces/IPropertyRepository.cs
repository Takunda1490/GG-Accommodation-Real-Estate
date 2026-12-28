using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Domain.Interfaces;

// --- Property repository interface ---
// Data access contract for Property entities.
public interface IPropertyRepository
{
    Task<Property?> GetByIdAsync(Guid id);
    Task<IEnumerable<Property>> GetAllAsync();

    // Filtered, paged listing for the public Browse page and admin listings.
    // Loads only the primary image per property (filtered Include) — full
    // gallery comes from GetByIdAsync on the detail page. Filters at SQL level;
    // search/location use case-insensitive ILIKE (Postgres). Paging clamped.
    Task<(IEnumerable<Property> Items, int TotalCount)> GetFilteredAsync(
        ListingType? listingType = null,
        string? status = null,
        Guid? landlordId = null,
        Guid? agentId = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        string? location = null,
        string? search = null,
        int page = 1,
        int pageSize = 20
    );

    Task<IEnumerable<Property>> GetByListingTypeAsync(ListingType listingType);
    Task<IEnumerable<Property>> GetByLandlordAsync(Guid landlordId);
    Task<IEnumerable<Property>> GetByAgentAsync(Guid agentId);

    Task AddAsync(Property property);
    Task UpdateAsync(Property property);
    Task DeleteAsync(Guid id);

    // Count of active (non-soft-deleted) properties — admin dashboard.
    Task<int> CountAsync();

    // Newest properties for the dashboard "Recent Properties" list.
    // Filtered Include → one primary image per property (list shape).
    Task<IEnumerable<Property>> GetRecentAsync(int take = 5);
}
