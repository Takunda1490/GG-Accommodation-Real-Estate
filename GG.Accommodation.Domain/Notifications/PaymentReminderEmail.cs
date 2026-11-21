namespace GG.Accommodation.Domain.Notifications;

// --- Payment reminder email template ---
// Sent to remind a tenant that a rent payment is due soon.
public class PaymentReminderEmail : EmailTemplate
{
    private readonly string _userName;
    private readonly string _propertyTitle;
    private readonly decimal _amount;
    private readonly string _currency;
    private readonly string _dueDate;
    private readonly string _portalUrl;

    public PaymentReminderEmail(
        string userName,
        string propertyTitle,
        decimal amount,
        string currency,
        string dueDate,
        string portalUrl)
    {
        _userName = userName;
        _propertyTitle = propertyTitle;
        _amount = amount;
        _currency = currency;
        _dueDate = dueDate;
        _portalUrl = portalUrl;
    }

    public override string Subject => "Rent Payment Reminder 💰";

    public override string HtmlBody => GetBaseHtml($"""
        <h1 style="color: #1a1824; margin: 0 0 16px; font-size: 28px;">Payment Due Soon</h1>
        <p style="font-size: 16px; margin: 0 0 24px;">Hi {_userName}, this is a friendly reminder that your rent payment is due soon.</p>
        
        <div style="background: #fefce8; border: 1px solid #fde047; border-radius: 8px; padding: 20px; margin: 24px 0;">
            <h2 style="color: #1a1824; margin: 0 0 16px; font-size: 18px;">Payment Details</h2>
            <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px 0; color: #5a595c;">Property</td><td style="padding: 8px 0; font-weight: 600;">{_propertyTitle}</td></tr>
                <tr><td style="padding: 8px 0; color: #5a595c;">Amount Due</td><td style="padding: 8px 0; font-weight: 600; color: #dc2626; font-size: 18px;">{_currency} {_amount:N2}</td></tr>
                <tr><td style="padding: 8px 0; color: #5a595c;">Due Date</td><td style="padding: 8px 0; font-weight: 600;">{_dueDate}</td></tr>
            </table>
        </div>
        
        <div style="text-align: center; margin: 32px 0;">
            <a href="{_portalUrl}" style="display: inline-block; background: #fec413; color: #1a1824; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px; text-decoration: none;">Make Payment</a>
        </div>
        
        <p style="font-size: 14px; color: #5a595c; margin: 0;">Please ensure payment is made before the due date to avoid late fees. Contact your landlord or agent if you have any issues.</p>
    """);

    public override string TextBody => GetBaseText($"""
Hi {_userName}, this is a friendly reminder that your rent payment is due soon.

Payment Details:
- Property: {_propertyTitle}
- Amount Due: {_currency} {_amount:N2}
- Due Date: {_dueDate}

Make payment here: {_portalUrl}

Please ensure payment is made before the due date to avoid late fees. Contact your landlord or agent if you have any issues.
""");
}
