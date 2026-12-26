using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Domain.Interfaces;

// --- Notification service interface ---
// Contract for sending notifications, marking them read, and fetching history.
public interface INotificationService
{
    Task SendAsync(Guid userId, string title, string message, NotificationType type);
    Task MarkAsReadAsync(Guid notificationId);
    Task<IEnumerable<Notification>> GetUnreadAsync(Guid userId);
    Task<(IEnumerable<NotificationDto> Items, int TotalCount)> GetHistoryPagedAsync(
        Guid userId,
        int page = 1,
        int pageSize = 20
    );
    Task<int> BroadcastAsync(
        Guid senderId,
        string title,
        string message,
        string? type,
        string? roleFilter
    );
}
