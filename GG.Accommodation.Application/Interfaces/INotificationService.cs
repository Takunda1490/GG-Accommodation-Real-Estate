using GG.Accommodation.Application.DTOs;

namespace GG.Accommodation.Application.Interfaces;

// --- Application-layer notification service interface ---
// Defines operations for creating, reading, and marking notifications.
public interface INotificationService
{
    Task<NotificationDto> CreateNotificationAsync(
        Guid userId,
        string title,
        string message,
        string type,
        Guid? relatedEntityId = null,
        string? relatedEntityType = null
    );

    Task<IEnumerable<NotificationDto>> GetUnreadAsync(Guid userId);
    Task<int> GetUnreadCountAsync(Guid userId);
    Task<IEnumerable<NotificationDto>> GetHistoryAsync(
        Guid userId,
        int page = 1,
        int pageSize = 20
    );
    Task<(IEnumerable<NotificationDto> Items, int TotalCount)> GetHistoryPagedAsync(
        Guid userId,
        int page = 1,
        int pageSize = 20
    );
    Task<bool> MarkAsReadAsync(Guid notificationId, Guid userId);
    Task<int> MarkAllAsReadAsync(Guid userId);

    Task<int> BroadcastAsync(
        Guid senderId,
        string title,
        string message,
        string? type,
        string? roleFilter
    );
}
