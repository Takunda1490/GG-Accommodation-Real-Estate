namespace GG.Accommodation.Domain.Enums;

// --- Types of notifications the system can send ---
public enum NotificationType
{
    Welcome = 1,
    LeaseCreated = 2,
    PaymentReminder = 3,
    ExpiryNotice = 4,
    PropertyApproved = 5,
    PropertyRejected = 6,
    MaintenanceScheduled = 7,
    General = 100
}
