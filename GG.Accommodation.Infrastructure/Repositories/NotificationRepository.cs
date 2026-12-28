using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GG.Accommodation.Infrastructure.Repositories;

// --- Notification repository implementation ---
// EF Core data access for Notification entities with user-scoped queries and soft-delete filtering.
public class NotificationRepository : INotificationRepository
{
    private readonly AppDbContext _context;

    public NotificationRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Notification?> GetByIdAsync(Guid id)
    {
        return await _context.Notifications.FirstOrDefaultAsync(n => n.Id == id);
    }

    public async Task<IEnumerable<Notification>> GetByUserAsync(
        Guid userId,
        int page = 1,
        int pageSize = 20
    )
    {
        return await _context
            .Notifications.Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
    }

    public async Task<IEnumerable<Notification>> GetUnreadByUserAsync(Guid userId)
    {
        return await _context
            .Notifications.Where(n => n.UserId == userId && !n.IsRead)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync();
    }

    public async Task<int> GetUnreadCountAsync(Guid userId)
    {
        return await _context
            .Notifications.Where(n => n.UserId == userId && !n.IsRead)
            .CountAsync();
    }

    public async Task<(IEnumerable<Notification> Items, int TotalCount)> GetAllPagedAsync(
        Guid? userId = null,
        int page = 1,
        int pageSize = 20
    )
    {
        var query = _context.Notifications.AsNoTracking();
        if (userId.HasValue)
            query = query.Where(n => n.UserId == userId.Value);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(n => n.CreatedAt)
            .Skip((Math.Max(page, 1) - 1) * pageSize)
            .Take(Math.Clamp(pageSize, 1, 100))
            .ToListAsync();

        return (items, total);
    }

    public async Task<int> CountByUserAsync(Guid userId)
    {
        return await _context.Notifications.CountAsync(n => n.UserId == userId);
    }

    public async Task AddAsync(Notification notification)
    {
        await _context.Notifications.AddAsync(notification);
        await _context.SaveChangesAsync();
    }

    public async Task AddManyAsync(IEnumerable<Notification> notifications)
    {
        await _context.Notifications.AddRangeAsync(notifications);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateAsync(Notification notification)
    {
        _context.Notifications.Update(notification);
        await _context.SaveChangesAsync();
    }
}
