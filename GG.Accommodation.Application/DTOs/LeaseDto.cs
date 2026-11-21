namespace GG.Accommodation.Application.DTOs;

// --- DTO for lease details (read model) ---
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
    string Status
);
