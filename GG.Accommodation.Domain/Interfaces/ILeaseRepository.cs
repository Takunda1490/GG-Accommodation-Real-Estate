using GG.Accommodation.Domain.Entities;

namespace GG.Accommodation.Domain.Interfaces;

// --- Lease repository interface ---
// Data access contract for Lease entities.
public interface ILeaseRepository
{
    Task<Lease?> GetByIdAsync(Guid id);
    Task<IEnumerable<Lease>> GetAllAsync();
    Task<IEnumerable<Lease>> GetByTenantAsync(Guid tenantId);
    Task<IEnumerable<Lease>> GetByLandlordAsync(Guid landlordId);
    Task<IEnumerable<Lease>> GetByPropertyAsync(Guid propertyId);
    Task AddAsync(Lease lease);
    Task UpdateAsync(Lease lease);
    Task DeleteAsync(Guid id);
        // Filtered, paged lease listing — admin console + future consumers.
    // status is a plain string (Lease.Status is a string, not an enum),
    // case-sensitive match. Empty/null status = no filter. Page/pageSize
    // clamped (100 max). AsNoTracking, ordered by CreatedAt desc.
    Task<(IEnumerable<Lease> Items, int TotalCount)> GetFilteredAsync(
        string? status = null,
        Guid? tenantId = null,
        Guid? landlordId = null,
        Guid? agentId = null,
        int page = 1,
        int pageSize = 20
    );
}
