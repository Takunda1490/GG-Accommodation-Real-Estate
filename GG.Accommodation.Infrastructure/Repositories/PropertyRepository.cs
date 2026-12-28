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

    public async Task<(IEnumerable<Property> Items, int TotalCount)> GetFilteredAsync(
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
    )
    {
        IQueryable<Property> query = _context
            .Properties.AsNoTracking()
            // Filtered Include — one image per property: primary first, else
            // the lowest sort order. Enough for list cards; GetByIdAsync still
            // loads the full gallery for detail pages.
            .Include(p =>
                p.Images.OrderByDescending(i => i.IsPrimary).ThenBy(i => i.SortOrder).Take(1)
            );

        if (listingType.HasValue)
            query = query.Where(p => p.ListingType == listingType.Value);

        if (
            !string.IsNullOrWhiteSpace(status)
            && Enum.TryParse<PropertyStatus>(status, ignoreCase: true, out var statusEnum)
        )
            query = query.Where(p => p.Status == statusEnum);

        if (landlordId.HasValue)
            query = query.Where(p => p.LandlordId == landlordId.Value);

        if (agentId.HasValue)
            query = query.Where(p => p.AgentId == agentId.Value);

        if (!string.IsNullOrWhiteSpace(location))
            query = query.Where(p =>
                EF.Functions.ILike(p.Address.City, $"%{location}%")
                || EF.Functions.ILike(p.Address.State, $"%{location}%")
            );

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(p =>
                EF.Functions.ILike(p.Title, $"%{search}%")
                || (p.Description != null && EF.Functions.ILike(p.Description, $"%{search}%"))
            );

        if (minPrice.HasValue)
            query = query.Where(p => p.Price.Amount >= minPrice.Value);

        if (maxPrice.HasValue)
            query = query.Where(p => p.Price.Amount <= maxPrice.Value);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(p => p.CreatedAt)
            .Skip((Math.Max(page, 1) - 1) * pageSize)
            .Take(Math.Clamp(pageSize, 1, 100))
            .ToListAsync();

        return (items, total);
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
                p.Images.OrderByDescending(i => i.IsPrimary)
                    .ThenBy(i => i.SortOrder)
                    .Take(1)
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
