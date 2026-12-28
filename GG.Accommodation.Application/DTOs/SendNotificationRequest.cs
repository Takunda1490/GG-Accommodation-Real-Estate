namespace GG.Accommodation.Application.DTOs;

// Request body for POST /api/notifications/send. Admin sends a
// notification to a specific user. Type defaults to "General" if omitted.
// Valid types: Welcome, LeaseCreated, PaymentReminder, ExpiryNotice,
// PropertyApproved, PropertyRejected, MaintenanceScheduled, General
// (see NotificationType enum).
public record SendNotificationRequest(
    Guid UserId,
    string Title,
    string Message,
    string? Type = null
);
