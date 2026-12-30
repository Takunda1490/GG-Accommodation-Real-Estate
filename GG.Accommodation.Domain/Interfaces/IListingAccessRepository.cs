using GG.Accommodation.Domain.Entities;

namespace GG.Accommodation.Domain.Interfaces;

// --- Listing access repository interface ---
// Data access contract for ListingAccess entities.
public interface IListingAccessRepository
{
    Task<ListingAccess?> GetByUserAndPropertyAsync(Guid userId, Guid propertyId);
    Task<ListingAccess?> GetByPaynowReferenceAsync(string paynowReference);
    Task<IEnumerable<ListingAccess>> GetByPropertyAsync(Guid propertyId);
    Task<IEnumerable<ListingAccess>> GetByUserAsync(Guid userId);
    Task AddAsync(ListingAccess listingAccess);
    Task UpdateAsync(ListingAccess listingAccess);
    Task<bool> HasAccessAsync(Guid userId, Guid propertyId);
    Task<IEnumerable<Guid>> GetCompletedByUserAndPropertiesAsync(Guid userId, IEnumerable<Guid> propertyIds);
}
