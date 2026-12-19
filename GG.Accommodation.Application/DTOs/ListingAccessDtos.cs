using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Application.DTOs;

// --- DTO for checking paywall access on a property ---
public record PropertyAccessCheckDto(
    Guid PropertyId,
    bool IsPaywalled,
    decimal AccessFee,
    string Currency,
    bool HasAccess,
    string? RedirectUrl = null, // Paynow redirect URL when payment needs to be initiated
    string? PaynowReference = null
);

// --- DTO for requesting purchase of listing access ---
public record PurchaseListingAccessDto(
    Guid PropertyId,
    string Email,
    string Phone
);

// --- DTO for listing access record ---
public record ListingAccessDto(
    Guid Id,
    Guid UserId,
    Guid PropertyId,
    decimal AmountPaid,
    string Currency,
    string? TransactionId,
    string? PaymentMethod,
    DateTime PurchasedAt,
    string Status
);

// --- Response after initiating a purchase ---
public record PurchaseListingAccessResponseDto(
    string PaynowReference,
    string RedirectUrl,
    bool Success,
    string? Error = null
);
