using GG.Accommodation.Application.Interfaces;
using Microsoft.Extensions.Configuration;
using Resend;

namespace GG.Accommodation.Infrastructure.Services;

// --- Email service implementation using Resend ---
public class EmailService : IEmailService
{
    private readonly IResend _resend;
    private readonly string _fromEmail;
    private readonly string _fromName;

    public EmailService(IResend resend, IConfiguration configuration)
    {
        _resend = resend;
        _fromEmail = configuration["Resend:FromEmail"] ?? "noreply@ggaccommodation.com";
        _fromName = configuration["Resend:FromName"] ?? "GG Accommodation";
    }

    // Sends an email to a single recipient
    public async Task<bool> SendEmailAsync(string toEmail, string subject, string htmlBody, string? textBody = null)
    {
        try
        {
            var message = new EmailMessage
            {
                From = $"{_fromName} <{_fromEmail}>",
                To = [toEmail],
                Subject = subject,
                HtmlBody = htmlBody,
                TextBody = textBody
            };

            await _resend.EmailSendAsync(message);
            return true;
        }
        catch
        {
            return false;
        }
    }

    // Sends an email with a display name for the recipient
    public async Task<bool> SendEmailAsync(string toEmail, string toName, string subject, string htmlBody, string? textBody = null)
    {
        try
        {
            var message = new EmailMessage
            {
                From = $"{_fromName} <{_fromEmail}>",
                To = [$"{toName} <{toEmail}>"],
                Subject = subject,
                HtmlBody = htmlBody,
                TextBody = textBody
            };

            await _resend.EmailSendAsync(message);
            return true;
        }
        catch
        {
            return false;
        }
    }
}
