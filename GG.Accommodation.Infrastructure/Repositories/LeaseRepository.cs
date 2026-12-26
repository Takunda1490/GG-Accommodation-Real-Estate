using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Infrastructure.Data;

using Microsoft.EntityFrameworkCore;

namespace GG.Accommodation.Infrastructure.Repositories;

// --- Lease repository implementation ---
// EF Core data access for Lease entities with soft-delete filtering.
public class LeaseRepository : ILeaseRepository
{
    private readonly AppDbContext _context;

    public LeaseRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Lease?> GetByIdAsync(Guid id)
    {
        return await _context.Leases
            .FirstOrDefaultAsync(l => l.Id == id);
    }

    public async Task<IEnumerable<Lease>> GetAllAsync()
    {
        return await _context.Leases
            .ToListAsync();
    }

    public async Task<IEnumerable<Lease>> GetByTenantAsync(Guid tenantId)
    {
        return await _context.Leases
            .Where(l => l.TenantId == tenantId)
            .ToListAsync();
    }

    public async Task<IEnumerable<Lease>> GetByLandlordAsync(Guid landlordId)
    {
        return await _context.Leases
            .Where(l => l.LandlordId == landlordId)
            .ToListAsync();
    }

    public async Task<IEnumerable<Lease>> GetByPropertyAsync(Guid propertyId)
    {
        return await _context.Leases
            .Where(l => l.PropertyId == propertyId)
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
        var lease = await _context.Leases.FindAsync(id);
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
        int pageSize = 20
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
                (l.Tenant != null
                    && (EF.Functions.ILike(l.Tenant.FullName, pattern)
                        || EF.Functions.ILike(l.Tenant.Email, pattern)))
                || (l.Property != null && EF.Functions.ILike(l.Property.Title, pattern))
                || (l.Landlord != null && EF.Functions.ILike(l.Landlord.FullName, pattern))
                || (l.Agent != null && EF.Functions.ILike(l.Agent.FullName, pattern))
            );
        }

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .Skip((Math.Max(page, 1) - 1) * pageSize)
            .Take(Math.Clamp(pageSize, 1, 100))
            .ToListAsync();

        return (items, total);
    }
}
