using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Domain.Entities;

// --- Notification entity ---
// Represents a notification sent to a user (welcome, lease created, payment reminder, etc.)
public class Notification : AuditableEntity
{
    public Guid UserId { get; protected set; }
    public NotificationType Type { get; protected set; }
    public string Title { get; protected set; } = string.Empty;
    public string Message { get; protected set; } = string.Empty;
    public bool IsRead { get; protected set; }
    public DateTime? ReadAt { get; protected set; }
        public Guid? RelatedEntityId { get; protected set; }
    public string? RelatedEntityType { get; protected set; }

    // Navigation property — EF resolves by convention; explicit HasOne
    // config lives in AppDbContext (added in this commit). Loaded when
    // the repository Includes it (admin listing) — null otherwise.
    public User User { get; protected set; } = null!;

    protected Notification() { }

    public Notification(
        Guid userId,
        NotificationType type,
        string title,
        string message,
        Guid? relatedEntityId = null,
        string? relatedEntityType = null)
    {
        UserId = userId;
        Type = type;
        Title = title;
        Message = message;
        RelatedEntityId = relatedEntityId;
        RelatedEntityType = relatedEntityType;
        IsRead = false;
    }

    // Marks the notification as read and records the read timestamp
    public void MarkAsRead()
    {
        if (!IsRead)
        {
            IsRead = true;
            ReadAt = DateTime.UtcNow;
            UpdateTimestamp();
        }
    }
}
