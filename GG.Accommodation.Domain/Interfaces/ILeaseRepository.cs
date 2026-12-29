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
    Task<(IEnumerable<Lease> Items, int TotalCount)> GetFilteredAsync(
        string? status = null,
        Guid? tenantId = null,
        Guid? landlordId = null,
        Guid? agentId = null,
        string? search = null,
        int page = 1,
        int pageSize = 20,
        string? sort = null,
        string? dir = null
    );
    Task AddAsync(Lease lease);
    Task UpdateAsync(Lease lease);
    Task DeleteAsync(Guid id);

    // Count of leases currently active — admin dashboard.
    Task<int> CountActiveAsync();

    // Newest active leases for the dashboard "Active Leases" list.
    Task<IEnumerable<Lease>> GetRecentActiveAsync(int take = 5);
    Task<IEnumerable<Lease>> GetExpiringAsync(int withinDays);
}
