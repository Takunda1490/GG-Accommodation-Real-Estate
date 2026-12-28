using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Application.DTOs;

public record PaymentDto(
    Guid Id,
    Guid LeaseId,
    Guid TenantId,
    decimal Amount,
    DateTime DueDate,
    DateTime? PaidDate,
    string Status,
    string Period,
    string? TransactionId = null,
    string? PaymentMethod = null,
    DateTime CreatedAt = default,
    Guid? PropertyId = null,
    string? TenantName = null,
    string? PropertyTitle = null
);
