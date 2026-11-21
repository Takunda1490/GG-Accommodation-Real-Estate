using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Domain.Interfaces;

// --- Property repository interface ---
// Data access contract for Property entities.
public interface IPropertyRepository
{
    Task<Property?> GetByIdAsync(Guid id);
    Task<IEnumerable<Property>> GetAllAsync();
    Task<IEnumerable<Property>> GetByListingTypeAsync(ListingType listingType);
    Task<IEnumerable<Property>> GetByLandlordAsync(Guid landlordId);
    Task<IEnumerable<Property>> GetByAgentAsync(Guid agentId);
    Task AddAsync(Property property);
    Task UpdateAsync(Property property);
    Task DeleteAsync(Guid id);
}
