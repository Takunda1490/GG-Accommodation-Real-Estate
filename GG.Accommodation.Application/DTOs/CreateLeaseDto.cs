namespace GG.Accommodation.Application.DTOs;

// --- DTO for creating a lease ---
public record CreateLeaseDto(
    Guid PropertyId,
    Guid TenantId,
    Guid LandlordId,
    Guid? AgentId,
    DateTime StartDate,
    DateTime EndDate,
    MoneyDto MonthlyRent,
    MoneyDto SecurityDeposit
);
