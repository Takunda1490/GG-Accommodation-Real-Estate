namespace GG.Accommodation.Application.DTOs;

public record MarkPaymentPaidRequest(string? TransactionId = null, string? PaymentMethod = null);
public record RefundPaymentRequest(string? Notes = null);
public record MarkPaymentFailedRequest(string? Notes = null);
