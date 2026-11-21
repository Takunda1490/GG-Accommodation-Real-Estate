namespace GG.Accommodation.Domain.Notifications;

// --- Expiry notice email template ---
// Sent to notify a tenant that their lease is expiring soon.
public class ExpiryNoticeEmail : EmailTemplate
{
    private readonly string _userName;
    private readonly string _propertyTitle;
    private readonly string _leaseEndDate;
    private readonly int _daysUntilExpiry;
    private readonly string _portalUrl;

    public ExpiryNoticeEmail(
        string userName,
        string propertyTitle,
        string leaseEndDate,
        int daysUntilExpiry,
        string portalUrl)
    {
        _userName = userName;
        _propertyTitle = propertyTitle;
        _leaseEndDate = leaseEndDate;
        _daysUntilExpiry = daysUntilExpiry;
        _portalUrl = portalUrl;
    }

    public override string Subject => "Lease Expiring Soon ⏰";

    public override string HtmlBody => GetBaseHtml($"""
        <h1 style="color: #1a1824; margin: 0 0 16px; font-size: 28px;">Lease Expiry Notice</h1>
        <p style="font-size: 16px; margin: 0 0 24px;">Hi {_userName}, your lease for <strong>{_propertyTitle}</strong> is expiring in <strong>{_daysUntilExpiry} day{(_daysUntilExpiry != 1 ? "s" : "")}</strong> ({_leaseEndDate}).</p>
        
        <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 20px; margin: 24px 0;">
            <h2 style="color: #dc2626; margin: 0 0 16px; font-size: 18px;">Action Required</h2>
            <p style="margin: 0 0 16px;">To continue your tenancy, please contact your landlord or agent to discuss renewal options.</p>
            <ul style="margin: 0; padding-left: 20px;">
                <li>Renew your current lease</li>
                <li>Negotiate new terms</li>
                <li>Plan for move-out if not renewing</li>
            </ul>
        </div>
        
        <div style="text-align: center; margin: 32px 0;">
            <a href="{_portalUrl}" style="display: inline-block; background: #fec413; color: #1a1824; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px; text-decoration: none;">View Lease Details</a>
        </div>
        
        <p style="font-size: 14px; color: #5a595c; margin: 0;">Don't wait until the last minute — start the conversation today.</p>
    """);

    public override string TextBody => GetBaseText($"""
Hi {_userName}, your lease for {_propertyTitle} is expiring in {_daysUntilExpiry} day{(_daysUntilExpiry != 1 ? "s" : "")} ({_leaseEndDate}).

Action Required:
To continue your tenancy, please contact your landlord or agent to discuss renewal options.
- Renew your current lease
- Negotiate new terms
- Plan for move-out if not renewing

View lease details: {_portalUrl}

Don't wait until the last minute — start the conversation today.
""");
}
