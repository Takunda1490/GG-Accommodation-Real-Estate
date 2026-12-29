using GG.Accommodation.Application.DTOs;

namespace GG.Accommodation.Application.Services;

public interface IPaymentService
{
    Task<IEnumerable<PaymentDto>> GetMyPaymentsAsync(Guid currentUserId, string currentUserRole);
    Task<(IEnumerable<PaymentDto> Items, int TotalCount)> GetAllPaymentsAsync(
        string? status,
        string? search,
        int page,
        int pageSize,
        string currentUserRole,
        string? sort = null,
        string? dir = null
    );
    Task<bool> MarkPaymentAsPaidAsync(
        Guid id,
        string? transactionId,
        string? paymentMethod,
        string currentUserRole
    );
    Task<bool> MarkPaymentAsRefundedAsync(Guid id, string? notes, string currentUserRole);
    Task<bool> MarkPaymentAsFailedAsync(Guid id, string? notes, string currentUserRole);
    Task<decimal> GetTotalPaidAsync();
    Task<Dictionary<string, int>> GetStatusCountsAsync();
    Task<PaymentPurchaseResponseDto> InitiatePaymentPurchaseAsync(
    Guid paymentId, Guid currentUserId, string email, string phone,
    string returnUrl, string resultUrl, string currentUserRole);
Task ConfirmPaymentFromWebhookAsync(string paynowReference, bool isPaid);
}

// Add this DTO to a new file or existing DTOs
public record PaymentDto(
    Guid Id,
    Guid LeaseId,
    Guid TenantId,
    decimal Amount,
    DateTime DueDate,
    DateTime? PaidDate,
    string Status,
    string Period
);
