namespace GG.Accommodation.Application.DTOs;

// --- DTO for creating a sales property ---
public record CreateSalesPropertyDto(
    string Title,
    string? Description,
    AddressDto Address,
    MoneyDto Price,
    Guid LandlordId,
    Guid? AgentId,
    int? Bedrooms,
    int? Bathrooms,
    int? SquareFeet,
    decimal ListPrice,
    bool IsPaywalled = false,
    decimal AccessFee = 0
);
