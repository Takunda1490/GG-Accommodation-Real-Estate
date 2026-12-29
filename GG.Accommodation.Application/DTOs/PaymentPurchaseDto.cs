namespace GG.Accommodation.Application.DTOs;

public record InitiatePaymentPurchaseDto(Guid PaymentId, string Email, string Phone);

public record PaymentPurchaseResponseDto(
    string PaynowReference,
    string RedirectUrl,
    bool Success,
    string? Error = null
);
