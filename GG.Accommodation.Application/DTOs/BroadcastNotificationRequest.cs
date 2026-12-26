namespace GG.Accommodation.Application.DTOs;

// Request body for POST /api/notifications/broadcast.
// Admin sends a notification to every user (Role = null) or to users
// holding a specific role (Role = "Agent", "Tenant", ...). Type defaults
// to "General" (see NotificationType enum for valid values).
public record BroadcastNotificationRequest(
    string Title,
    string Message,
    string? Type = null,
    string? Role = null
);
