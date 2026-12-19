namespace GG.Accommodation.Application.DTOs;

// --- DTO for creating a rental property ---
public record CreateRentalPropertyDto(
    string Title,
    string? Description,
    AddressDto Address,
    MoneyDto Price,
    Guid LandlordId,
    Guid? AgentId,
    int? Bedrooms,
    int? Bathrooms,
    int? SquareFeet,
    decimal MonthlyRent,
    decimal SecurityDeposit,
    bool IsPaywalled = false,
    decimal AccessFee = 0
);
