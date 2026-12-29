using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GG.Accommodation.Infrastructure.Repositories;

// --- Lease repository implementation ---
// EF Core data access for Lease entities with soft-delete filtering and
// navigation Includes (Property, Tenant, Landlord, Agent) for DTO enrichment.
public class LeaseRepository : ILeaseRepository
{
    private readonly AppDbContext _context;

    public LeaseRepository(AppDbContext context)
    {
        _context = context;
    }

    private IQueryable<Lease> WithNavs() =>
        _context
            .Leases.AsNoTracking()
            .Include(l => l.Property)
            .Include(l => l.Tenant)
            .Include(l => l.Landlord)
            .Include(l => l.Agent);

    public async Task<Lease?> GetByIdAsync(Guid id) =>
        await WithNavs().FirstOrDefaultAsync(l => l.Id == id);

    public async Task<IEnumerable<Lease>> GetAllAsync() =>
        await WithNavs().OrderByDescending(l => l.CreatedAt).ToListAsync();

    public async Task<IEnumerable<Lease>> GetByTenantAsync(Guid tenantId) =>
        await WithNavs()
            .Where(l => l.TenantId == tenantId)
            .OrderByDescending(l => l.CreatedAt)
            .ToListAsync();

    public async Task<IEnumerable<Lease>> GetByLandlordAsync(Guid landlordId) =>
        await WithNavs()
            .Where(l => l.LandlordId == landlordId)
            .OrderByDescending(l => l.CreatedAt)
            .ToListAsync();

    public async Task<IEnumerable<Lease>> GetByPropertyAsync(Guid propertyId) =>
        await WithNavs().Where(l => l.PropertyId == propertyId).ToListAsync();

    public async Task<int> CountActiveAsync()
    {
        return await _context.Leases.CountAsync(l => l.Status == "Active");
    }

    public async Task<IEnumerable<Lease>> GetRecentActiveAsync(int take = 5)
    {
        return await WithNavs()
            .Where(l => l.Status == "Active")
            .OrderByDescending(l => l.CreatedAt)
            .Take(Math.Clamp(take, 1, 20))
            .ToListAsync();
    }

    public async Task AddAsync(Lease lease)
    {
        await _context.Leases.AddAsync(lease);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateAsync(Lease lease)
    {
        _context.Leases.Update(lease);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid id)
    {
        var lease = await _context.Leases.FirstOrDefaultAsync(l => l.Id == id);
        if (lease != null)
        {
            lease.SoftDelete();
            _context.Leases.Update(lease);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<(IEnumerable<Lease> Items, int TotalCount)> GetFilteredAsync(
        string? status = null,
        Guid? tenantId = null,
        Guid? landlordId = null,
        Guid? agentId = null,
        string? search = null,
        int page = 1,
        int pageSize = 20,
        string? sort = null,
        string? dir = null
    )
    {
        var query = WithNavs();

        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(l => l.Status == status);

        if (tenantId.HasValue)
            query = query.Where(l => l.TenantId == tenantId.Value);

        if (landlordId.HasValue)
            query = query.Where(l => l.LandlordId == landlordId.Value);

        if (agentId.HasValue)
            query = query.Where(l => l.AgentId == agentId.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{search.Trim()}%";
            query = query.Where(l =>
                (
                    l.Tenant != null
                    && (
                        EF.Functions.ILike(l.Tenant.FullName, pattern)
                        || EF.Functions.ILike(l.Tenant.Email, pattern)
                    )
                )
                || (l.Property != null && EF.Functions.ILike(l.Property.Title, pattern))
                || (l.Landlord != null && EF.Functions.ILike(l.Landlord.FullName, pattern))
                || (l.Agent != null && EF.Functions.ILike(l.Agent.FullName, pattern))
            );
        }

        var total = await query.CountAsync();

        var desc = string.Equals(dir, "desc", StringComparison.OrdinalIgnoreCase);
        IOrderedQueryable<Lease> ordered = sort switch
        {
            "status" => desc
                ? query.OrderByDescending(l => l.Status)
                : query.OrderBy(l => l.Status),
            "startDate" => desc
                ? query.OrderByDescending(l => l.StartDate)
                : query.OrderBy(l => l.StartDate),
            "tenant" => desc
                ? query.OrderByDescending(l => l.Tenant != null ? l.Tenant.FullName : "")
                : query.OrderBy(l => l.Tenant != null ? l.Tenant.FullName : ""),
            "property" => desc
                ? query.OrderByDescending(l => l.Property != null ? l.Property.Title : "")
                : query.OrderBy(l => l.Property != null ? l.Property.Title : ""),
            _ => desc ? query.OrderByDescending(l => l.CreatedAt) : query.OrderBy(l => l.CreatedAt),
        };

        var items = await ordered
            .Skip((Math.Max(page, 1) - 1) * pageSize)
            .Take(Math.Clamp(pageSize, 1, 100))
            .ToListAsync();

        return (items, total);
    }

    public async Task<IEnumerable<Lease>> GetExpiringAsync(int withinDays)
    {
        var now = DateTime.UtcNow;
        return await WithNavs()
            .Where(l =>
                l.Status == "Active" && l.EndDate >= now && l.EndDate <= now.AddDays(withinDays)
            )
            .OrderBy(l => l.EndDate)
            .ToListAsync();
    }
}
