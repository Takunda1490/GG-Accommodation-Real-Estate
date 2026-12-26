using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GG.Accommodation.Infrastructure.Repositories;

// --- Property repository implementation ---
// EF Core data access for Property entities with image eager loading and soft-delete filtering.
public class PropertyRepository : IPropertyRepository
{
    private readonly AppDbContext _context;

    public PropertyRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Property?> GetByIdAsync(Guid id)
    {
        return await _context
            .Properties.Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<IEnumerable<Property>> GetAllAsync()
    {
        return await _context.Properties.Include(p => p.Images).ToListAsync();
    }

    public async Task<int> CountAsync()
    {
        return await _context.Properties.CountAsync();
    }

    public async Task<IEnumerable<Property>> GetRecentAsync(int take = 5)
    {
        return await _context
            .Properties.AsNoTracking()
            .Include(p =>
                p.Images.OrderByDescending(i => i.IsPrimary).ThenBy(i => i.SortOrder).Take(1)
            )
            .OrderByDescending(p => p.CreatedAt)
            .Take(Math.Clamp(take, 1, 20))
            .ToListAsync();
    }

    public async Task<IEnumerable<Property>> GetByListingTypeAsync(ListingType listingType)
    {
        return await _context
            .Properties.Include(p => p.Images)
            .Where(p => p.ListingType == listingType)
            .ToListAsync();
    }

    public async Task<IEnumerable<Property>> GetByLandlordAsync(Guid landlordId)
    {
        return await _context
            .Properties.Include(p => p.Images)
            .Where(p => p.LandlordId == landlordId)
            .ToListAsync();
    }

    public async Task<IEnumerable<Property>> GetByAgentAsync(Guid agentId)
    {
        return await _context
            .Properties.Include(p => p.Images)
            .Where(p => p.AgentId == agentId)
            .ToListAsync();
    }

    public async Task AddAsync(Property property)
    {
        await _context.Properties.AddAsync(property);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateAsync(Property property)
    {
        _context.Properties.Update(property);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid id)
    {
        var property = await _context.Properties.FindAsync(id);
        if (property != null)
        {
            property.SoftDelete();
            _context.Properties.Update(property);
            await _context.SaveChangesAsync();
        }
    }
}
