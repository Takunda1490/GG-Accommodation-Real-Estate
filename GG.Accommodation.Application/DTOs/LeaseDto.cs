namespace GG.Accommodation.Application.DTOs;

// --- DTO for lease details (read model) ---
// Positional args: original fields first, then the nav-enrichment fields
// with defaults so old constructor calls / serializers still work.
// TenantName / PropertyTitle / LandlordName / AgentName are populated
// when the repository includes the nav properties; null otherwise.
public record LeaseDto(
    Guid Id,
    Guid PropertyId,
    Guid TenantId,
    Guid LandlordId,
    Guid? AgentId,
    DateTime StartDate,
    DateTime EndDate,
    MoneyDto MonthlyRent,
    MoneyDto SecurityDeposit,
    string Status,
    string? TenantName = null,
    string? PropertyTitle = null,
    string? LandlordName = null,
    string? AgentName = null
);
