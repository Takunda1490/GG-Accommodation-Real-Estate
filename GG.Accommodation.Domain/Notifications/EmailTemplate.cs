namespace GG.Accommodation.Domain.Notifications;

// --- Abstract base class for email templates ---
// Provides a shared HTML/text wrapper (GetBaseHtml / GetBaseText) with GG Accommodation branding.
public abstract class EmailTemplate
{
    public abstract string Subject { get; }
    public abstract string HtmlBody { get; }
    public abstract string TextBody { get; }

    // Builds the full HTML email with header, content, footer, and branding
    protected string GetBaseHtml(string content)
    {
        return $"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{Subject}</title>
</head>
<body style="font-family: 'Poppins', Arial, sans-serif; line-height: 1.6; color: #1d1b28; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: #fffcf4; border-radius: 12px; padding: 32px; border: 1px solid #e8e6df;">
        <div style="text-align: center; margin-bottom: 24px;">
            <div style="display: inline-block; width: 56px; height: 56px; background: #fec413; border-radius: 12px; line-height: 56px;">
                <span style="font-size: 24px; font-weight: 700; color: #1a1824;">GG</span>
            </div>
        </div>
        {content}
        <hr style="border: none; border-top: 1px solid #e8e6df; margin: 24px 0;">
        <p style="font-size: 12px; color: #5a595c; text-align: center; margin: 0;">
            © 2026 GG Accommodation. All rights reserved.<br>
            This email was sent to you because you have an account with GG Accommodation.
        </p>
    </div>
</body>
</html>
""";
    }

    // Builds the plain-text version of the email
    protected string GetBaseText(string content)
    {
        return $"""
GG Accommodation

{content}

---
© 2026 GG Accommodation. All rights reserved.
This email was sent to you because you have an account with GG Accommodation.
""";
    }
}
