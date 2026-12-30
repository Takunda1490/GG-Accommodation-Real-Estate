namespace GG.Accommodation.Domain.Notifications;

// --- Payment receipt email template ---
// Sent to a tenant when their rent payment is marked paid.
public class PaymentReceiptEmail : EmailTemplate
{
    private readonly string _userName;
    private readonly string _propertyTitle;
    private readonly decimal _amount;
    private readonly string _currency;
    private readonly string _period;
    private readonly string _paymentMethod;
    private readonly string _transactionId;
    private readonly string _paidDate;

    public PaymentReceiptEmail(
        string userName,
        string propertyTitle,
        decimal amount,
        string currency,
        string period,
        string paymentMethod,
        string transactionId,
        string paidDate)
    {
        _userName = userName;
        _propertyTitle = propertyTitle;
        _amount = amount;
        _currency = currency;
        _period = period;
        _paymentMethod = paymentMethod;
        _transactionId = transactionId;
        _paidDate = paidDate;
    }

    public override string Subject => $"Payment Receipt — {_period}";

    public override string HtmlBody => GetBaseHtml($"""
        <h1 style="color: #1a1824; margin: 0 0 16px; font-size: 28px;">Payment Received — Thank You</h1>
        <p style="font-size: 16px; margin: 0 0 24px;">Hi {_userName}, your rent payment has been received.</p>

        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px; margin: 24px 0;">
            <h2 style="color: #1a1824; margin: 0 0 16px; font-size: 18px;">Receipt Details</h2>
            <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px 0; color: #5a595c;">Property</td><td style="padding: 8px 0; font-weight: 600;">{_propertyTitle}</td></tr>
                <tr><td style="padding: 8px 0; color: #5a595c;">Period</td><td style="padding: 8px 0; font-weight: 600;">{_period}</td></tr>
                <tr><td style="padding: 8px 0; color: #5a595c;">Amount Paid</td><td style="padding: 8px 0; font-weight: 600; color: #16a34a; font-size: 18px;">{_currency} {_amount:N2}</td></tr>
                <tr><td style="padding: 8px 0; color: #5a595c;">Method</td><td style="padding: 8px 0; font-weight: 600;">{_paymentMethod}</td></tr>
                <tr><td style="padding: 8px 0; color: #5a595c;">Transaction ID</td><td style="padding: 8px 0; font-weight: 600; font-family: monospace;">{_transactionId}</td></tr>
                <tr><td style="padding: 8px 0; color: #5a595c;">Paid Date</td><td style="padding: 8px 0; font-weight: 600;">{_paidDate}</td></tr>
            </table>
        </div>

        <p style="font-size: 14px; color: #5a595c; margin: 0;">Keep this receipt for your records. Contact your landlord or agent if you have any questions.</p>
    """);

    public override string TextBody => GetBaseText($"""
Hi {_userName}, your rent payment has been received.

Receipt Details:
- Property: {_propertyTitle}
- Period: {_period}
- Amount Paid: {_currency} {_amount:N2}
- Method: {_paymentMethod}
- Transaction ID: {_transactionId}
- Paid Date: {_paidDate}

Keep this receipt for your records. Contact your landlord or agent if you have any questions.
""");
}
