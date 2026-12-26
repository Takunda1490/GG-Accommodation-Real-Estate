using GG.Accommodation.Domain.Entities;

namespace GG.Accommodation.Domain.Interfaces;

// --- Notification repository interface ---
// Data access contract for Notification entities.
public interface INotificationRepository
{
    Task<Notification?> GetByIdAsync(Guid id);
    Task<IEnumerable<Notification>> GetByUserAsync(Guid userId, int page = 1, int pageSize = 20);
    Task<IEnumerable<Notification>> GetUnreadByUserAsync(Guid userId);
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
    Task<int> GetUnreadCountAsync(Guid userId);
    Task AddAsync(Notification notification);
    Task UpdateAsync(Notification notification);

    // Paged listing of all notifications across all users — admin view.
    // userId filter is optional. Ordered by CreatedAt desc; paging clamped.
    Task<(IEnumerable<Notification> Items, int TotalCount)> GetAllPagedAsync(
        Guid? userId = null,
        int page = 1,
        int pageSize = 20
    );
}
