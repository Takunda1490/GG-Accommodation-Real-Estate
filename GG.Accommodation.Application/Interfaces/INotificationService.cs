using GG.Accommodation.Application.DTOs;

namespace GG.Accommodation.Application.Interfaces;

public interface INotificationService
{
    Task<NotificationDto> CreateNotificationAsync(
        Guid userId, string title, string message, string type,
        Guid? relatedEntityId = null, string? relatedEntityType = null);

    Task<IEnumerable<NotificationDto>> GetUnreadAsync(Guid userId);
    Task<int> GetUnreadCountAsync(Guid userId);
    Task<IEnumerable<NotificationDto>> GetHistoryAsync(Guid userId, int page = 1, int pageSize = 20);
    Task<(IEnumerable<NotificationDto> Items, int TotalCount)> GetHistoryPagedAsync(Guid userId, int page = 1, int pageSize = 20);
    Task<bool> MarkAsReadAsync(Guid notificationId, Guid userId);
    Task<int> MarkAllAsReadAsync(Guid userId);
    Task<int> BroadcastAsync(Guid senderId, string title, string message, string? type, string? roleFilter);
    Task<(IEnumerable<NotificationDto> Items, int TotalCount)> GetAllPagedAsync(
        Guid? userId, int page, int pageSize, string currentUserRole);
}
