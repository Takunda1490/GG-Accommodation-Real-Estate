namespace GG.Accommodation.Domain.Interfaces;

// --- Paynow payment gateway interface (Zimbabwe) ---
// Abstracts the Paynow payment flow so the controller doesn't depend on the SDK directly.
public interface IPaynowService
{
    // Initiates a payment and returns the redirect URL + Paynow reference
    Task<PaynowPaymentInitResponse> InitiatePaymentAsync(
        string reference,
        decimal amount,
        string email,
        string phone,
        string returnUrl,
        string resultUrl,
        string description = "Property listing access");

    // Verifies a payment status via Paynow's status query API
    Task<PaynowPaymentStatusResponse> CheckPaymentStatusAsync(string paynowReference);

    // Processes a Paynow result/notification webhook (server-to-server callback)
    Task<bool> ProcessResultNotificationAsync(Dictionary<string, string> parameters);
}

// Response when initiating a Paynow payment
public record PaynowPaymentInitResponse(
    string PaynowReference,
    string RedirectUrl,
    bool Success,
    string? Error = null
);

// Response when checking Paynow payment status
public record PaynowPaymentStatusResponse(
    string PaynowReference,
    string Status, // "paid", "cancelled", "created", "declined"
    bool IsPaid,
    string? Error = null
);
