namespace GG.Accommodation.Domain.Notifications;

// --- Welcome email template ---
// Sent when a new user joins GG Accommodation.
public class WelcomeEmail : EmailTemplate
{
    private readonly string _userName;
    private readonly string _loginUrl;

    public WelcomeEmail(string userName, string loginUrl)
    {
        _userName = userName;
        _loginUrl = loginUrl;
    }

    public override string Subject => "Welcome to GG Accommodation! 🏠";

    public override string HtmlBody => GetBaseHtml($"""
        <h1 style="color: #1a1824; margin: 0 0 16px; font-size: 28px;">Welcome, {_userName}!</h1>
        <p style="font-size: 16px; margin: 0 0 24px;">Thank you for joining GG Accommodation. We're excited to help you find your perfect home.</p>
        <div style="text-align: center; margin: 32px 0;">
            <a href="{_loginUrl}" style="display: inline-block; background: #fec413; color: #1a1824; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px; text-decoration: none;">Get Started</a>
        </div>
        <p style="font-size: 14px; color: #5a595c; margin: 0;">If you have any questions, feel free to reach out to our support team.</p>
    """);

    public override string TextBody => GetBaseText($"""
Welcome, {_userName}!

Thank you for joining GG Accommodation. We're excited to help you find your perfect home.

Get started here: {_loginUrl}

If you have any questions, feel free to reach out to our support team.
""");
}
