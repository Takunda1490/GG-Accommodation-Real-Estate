namespace GG.Accommodation.Domain.Interfaces;

// --- Email service interface ---
// Defines the contract for sending emails (used by NotificationService / email templates).
public interface IEmailService
{
    Task SendAsync(string to, string subject, string body);
    Task SendWelcomeEmailAsync(string to, string fullName);
    Task SendBookingConfirmationAsync(string to, string propertyTitle, DateTime startDate);
}
