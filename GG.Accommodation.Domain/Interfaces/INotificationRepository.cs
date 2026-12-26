using GG.Accommodation.Domain.Entities;

namespace GG.Accommodation.Domain.Interfaces;

// --- Notification repository interface ---
// Data access contract for Notification entities.
public interface INotificationRepository
{
    Task<Notification?> GetByIdAsync(Guid id);
    Task<IEnumerable<Notification>> GetByUserAsync(Guid userId, int page = 1, int pageSize = 20);
    Task<IEnumerable<Notification>> GetUnreadByUserAsync(Guid userId);
    Task<int> GetUnreadCountAsync(Guid userId);
    Task AddAsync(Notification notification);
    Task UpdateAsync(Notification notification);
        // Bulk insert in one SaveChangesAsync — used by the broadcast
    // endpoint (admin sends to N users). A loop of AddAsync would fire
    // N SaveChanges; AddRangeAsync batches them.
    Task AddManyAsync(IEnumerable<Notification> notifications);
}
