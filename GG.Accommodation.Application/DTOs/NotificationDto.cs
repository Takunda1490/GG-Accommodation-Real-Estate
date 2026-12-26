using System.ComponentModel.DataAnnotations;

namespace GG.Accommodation.Application.DTOs;

// --- DTO for notification data transfer ---
public class NotificationDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public DateTime? ReadAt { get; set; }
    public Guid? RelatedEntityId { get; set; }
    public string? RelatedEntityType { get; set; }
    public DateTime CreatedAt { get; set; }

    // Enriched when the repository Includes Notification.User — admin
    // listings only. Null in the per-user endpoints (no Include there —
    // it'd be a self-join that returns the caller, redundant).
    public string? UserEmail { get; set; }
    public string? UserName { get; set; }
}
