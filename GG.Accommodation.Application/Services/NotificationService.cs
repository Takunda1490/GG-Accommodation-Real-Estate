using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;

namespace GG.Accommodation.Application.Services;

// --- Notification service implementation ---
public class NotificationService : GG.Accommodation.Application.Interfaces.INotificationService
{
    private readonly INotificationRepository _notificationRepository;
    private readonly IMapper _mapper;

    public NotificationService(INotificationRepository notificationRepository, IMapper mapper)
    {
        _notificationRepository = notificationRepository;
        _mapper = mapper;
    }

    // Creates a new notification for a user
    public async Task<NotificationDto> CreateNotificationAsync(
        Guid userId,
        string title,
        string message,
        string type,
        Guid? relatedEntityId = null,
        string? relatedEntityType = null)
    {
        if (!Enum.TryParse<NotificationType>(type, true, out var notificationType))
        {
            notificationType = NotificationType.General;
        }

        var notification = new Notification(userId, notificationType, title, message, relatedEntityId, relatedEntityType);
        await _notificationRepository.AddAsync(notification);
        return _mapper.Map<NotificationDto>(notification);
    }

    // Returns all unread notifications for a user
    public async Task<IEnumerable<NotificationDto>> GetUnreadAsync(Guid userId)
    {
        var notifications = await _notificationRepository.GetUnreadByUserAsync(userId);
        return _mapper.Map<IEnumerable<NotificationDto>>(notifications);
    }

    // Returns the count of unread notifications for a user
    public async Task<int> GetUnreadCountAsync(Guid userId)
    {
        return await _notificationRepository.GetUnreadCountAsync(userId);
    }

    // Returns a paginated history of all notifications for a user
    public async Task<IEnumerable<NotificationDto>> GetHistoryAsync(Guid userId, int page = 1, int pageSize = 20)
    {
        var notifications = await _notificationRepository.GetByUserAsync(userId, page, pageSize);
        return _mapper.Map<IEnumerable<NotificationDto>>(notifications);
    }

    // Marks a single notification as read (only if it belongs to the user)
    public async Task<bool> MarkAsReadAsync(Guid notificationId, Guid userId)
    {
        var notification = await _notificationRepository.GetByIdAsync(notificationId);
        if (notification == null || notification.UserId != userId)
            return false;

        notification.MarkAsRead();
        await _notificationRepository.UpdateAsync(notification);
        return true;
    }

    // Marks all unread notifications for a user as read; returns count
    public async Task<int> MarkAllAsReadAsync(Guid userId)
    {
        var notifications = await _notificationRepository.GetUnreadByUserAsync(userId);
        int count = 0;
        foreach (var notification in notifications)
        {
            notification.MarkAsRead();
            await _notificationRepository.UpdateAsync(notification);
            count++;
        }
        return count;
    }

        public async Task<(IEnumerable<NotificationDto> Items, int TotalCount)> GetAllPagedAsync(
        Guid? userId,
        int page,
        int pageSize,
        string currentUserRole
    )
    {
        if (currentUserRole != "Admin")
            throw new UnauthorizedAccessException("Only admins can list all notifications.");

        var (items, total) = await _notificationRepository.GetAllPagedAsync(
            userId,
            page,
            pageSize
        );
        return (_mapper.Map<IEnumerable<NotificationDto>>(items), total);
    }
}
