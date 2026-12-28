using GG.Accommodation.Domain.Entities;

namespace GG.Accommodation.Domain.Interfaces;

public interface INotificationRepository
{
    Task<Notification?> GetByIdAsync(Guid id);
    Task<IEnumerable<Notification>> GetByUserAsync(Guid userId, int page = 1, int pageSize = 20);
    Task<IEnumerable<Notification>> GetUnreadByUserAsync(Guid userId);
    Task<int> GetUnreadCountAsync(Guid userId);
    Task AddAsync(Notification notification);
    Task UpdateAsync(Notification notification);

    Task<int> CountByUserAsync(Guid userId);

    Task AddManyAsync(IEnumerable<Notification> notifications);

    Task<(IEnumerable<Notification> Items, int TotalCount)> GetAllPagedAsync(
        Guid? userId = null, int page = 1, int pageSize = 20);
}
