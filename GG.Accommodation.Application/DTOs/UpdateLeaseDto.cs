namespace GG.Accommodation.Application.DTOs;

// --- DTO for updating a lease's terms (dates, rent, deposit) ---
public record UpdateLeaseDto(
    DateTime StartDate,
    DateTime EndDate,
    MoneyDto MonthlyRent,
    MoneyDto SecurityDeposit
);
