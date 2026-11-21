namespace GG.Accommodation.Domain.Notifications;

// --- Lease created email template ---
// Sent to a tenant when their lease agreement has been created.
public class LeaseCreatedEmail : EmailTemplate
{
    private readonly string _userName;
    private readonly string _propertyTitle;
    private readonly string _propertyAddress;
    private readonly string _leaseStartDate;
    private readonly string _leaseEndDate;
    private readonly decimal _monthlyRent;
    private readonly string _currency;
    private readonly string _portalUrl;

    public LeaseCreatedEmail(
        string userName,
        string propertyTitle,
        string propertyAddress,
        string leaseStartDate,
        string leaseEndDate,
        decimal monthlyRent,
        string currency,
        string portalUrl)
    {
        _userName = userName;
        _propertyTitle = propertyTitle;
        _propertyAddress = propertyAddress;
        _leaseStartDate = leaseStartDate;
        _leaseEndDate = leaseEndDate;
        _monthlyRent = monthlyRent;
        _currency = currency;
        _portalUrl = portalUrl;
    }

    public override string Subject => "Your Lease Agreement is Ready 📋";

    public override string HtmlBody => GetBaseHtml($"""
        <h1 style="color: #1a1824; margin: 0 0 16px; font-size: 28px;">Lease Created Successfully</h1>
        <p style="font-size: 16px; margin: 0 0 24px;">Hi {_userName}, your lease has been created and is ready for review.</p>
        
        <div style="background: #f5f3ee; border-radius: 8px; padding: 20px; margin: 24px 0;">
            <h2 style="color: #1a1824; margin: 0 0 16px; font-size: 18px;">Lease Details</h2>
            <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px 0; color: #5a595c;">Property</td><td style="padding: 8px 0; font-weight: 600;">{_propertyTitle}</td></tr>
                <tr><td style="padding: 8px 0; color: #5a595c;">Address</td><td style="padding: 8px 0;">{_propertyAddress}</td></tr>
                <tr><td style="padding: 8px 0; color: #5a595c;">Lease Period</td><td style="padding: 8px 0;">{_leaseStartDate} – {_leaseEndDate}</td></tr>
                <tr><td style="padding: 8px 0; color: #5a595c;">Monthly Rent</td><td style="padding: 8px 0; font-weight: 600;">{_currency} {_monthlyRent:N2}</td></tr>
            </table>
        </div>
        
        <div style="text-align: center; margin: 32px 0;">
            <a href="{_portalUrl}" style="display: inline-block; background: #fec413; color: #1a1824; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px; text-decoration: none;">View Lease in Portal</a>
        </div>
        
        <p style="font-size: 14px; color: #5a595c; margin: 0;">Please review the lease terms and contact your agent if you have any questions.</p>
    """);

    public override string TextBody => GetBaseText($"""
Hi {_userName}, your lease has been created and is ready for review.

Lease Details:
- Property: {_propertyTitle}
- Address: {_propertyAddress}
- Lease Period: {_leaseStartDate} – {_leaseEndDate}
- Monthly Rent: {_currency} {_monthlyRent:N2}

View lease in portal: {_portalUrl}

Please review the lease terms and contact your agent if you have any questions.
""");
}
