using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GG.Accommodation.Infrastructure.Repositories;

// --- Listing access repository implementation ---
// EF Core data access for ListingAccess entities.
public class ListingAccessRepository : IListingAccessRepository
{
    private readonly AppDbContext _context;

    public ListingAccessRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ListingAccess?> GetByUserAndPropertyAsync(Guid userId, Guid propertyId)
    {
        return await _context.ListingAccess.FirstOrDefaultAsync(l =>
            l.UserId == userId && l.PropertyId == propertyId
        );
    }

    public async Task<ListingAccess?> GetByPaynowReferenceAsync(string paynowReference)
    {
        return await _context.ListingAccess.FirstOrDefaultAsync(l =>
            l.TransactionId == paynowReference
        );
    }

    public async Task<IEnumerable<ListingAccess>> GetByPropertyAsync(Guid propertyId)
    {
        return await _context
            .ListingAccess.Where(l => l.PropertyId == propertyId)
            .OrderByDescending(l => l.PurchasedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<ListingAccess>> GetByUserAsync(Guid userId)
    {
        return await _context
            .ListingAccess.Where(l => l.UserId == userId)
            .OrderByDescending(l => l.PurchasedAt)
            .ToListAsync();
    }

    public async Task AddAsync(ListingAccess listingAccess)
    {
        await _context.ListingAccess.AddAsync(listingAccess);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateAsync(ListingAccess listingAccess)
    {
        _context.ListingAccess.Update(listingAccess);
        await _context.SaveChangesAsync();
    }

    public async Task<bool> HasAccessAsync(Guid userId, Guid propertyId)
    {
        return await _context.ListingAccess.AnyAsync(l =>
            l.UserId == userId
            && l.PropertyId == propertyId
            && l.Status == Domain.Entities.ListingAccessStatus.Completed
        );
    }

    public async Task<IEnumerable<Guid>> GetCompletedByUserAndPropertiesAsync(
        Guid userId,
        IEnumerable<Guid> propertyIds
    )
    {
        return await _context
            .ListingAccess.Where(l =>
                l.UserId == userId
                && l.Status == Domain.Entities.ListingAccessStatus.Completed
                && propertyIds.Contains(l.PropertyId)
            )
            .Select(l => l.PropertyId)
            .Distinct()
            .ToListAsync();
    }
}
