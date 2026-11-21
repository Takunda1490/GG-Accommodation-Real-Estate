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
            .FirstOrDefaultAsync(l => l.Id == id && !l.IsDeleted);
    }

    public async Task<IEnumerable<Lease>> GetAllAsync()
    {
        return await _context.Leases
            .Where(l => !l.IsDeleted)
            .ToListAsync();
    }

    public async Task<IEnumerable<Lease>> GetByTenantAsync(Guid tenantId)
    {
        return await _context.Leases
            .Where(l => !l.IsDeleted && l.TenantId == tenantId)
            .ToListAsync();
    }

    public async Task<IEnumerable<Lease>> GetByLandlordAsync(Guid landlordId)
    {
        return await _context.Leases
            .Where(l => !l.IsDeleted && l.LandlordId == landlordId)
            .ToListAsync();
    }

    public async Task<IEnumerable<Lease>> GetByPropertyAsync(Guid propertyId)
    {
        return await _context.Leases
            .Where(l => !l.IsDeleted && l.PropertyId == propertyId)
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
}
