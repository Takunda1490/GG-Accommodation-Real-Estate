namespace GG.Accommodation.Application.Interfaces;

// --- Application-layer email service interface ---
// Defines the contract for sending emails via the infrastructure layer (Resend).
public interface IEmailService
{
    Task<bool> SendEmailAsync(string toEmail, string subject, string htmlBody, string? textBody = null);
    Task<bool> SendEmailAsync(string toEmail, string toName, string subject, string htmlBody, string? textBody = null);
}
