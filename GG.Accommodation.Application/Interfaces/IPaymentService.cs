using GG.Accommodation.Application.DTOs;

namespace GG.Accommodation.Application.Services;

public interface IPaymentService
{
    Task<IEnumerable<PaymentDto>> GetMyPaymentsAsync(Guid currentUserId, string currentUserRole);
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
