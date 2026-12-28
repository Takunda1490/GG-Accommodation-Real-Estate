namespace GG.Accommodation.Application.DTOs;

// Unified update DTO — replaces CreateRentalPropertyDto binding on PUT
// /api/properties/{id}. Carries fields for both rental and sales listings;
// PropertyService.UpdatePropertyAsync dispatches to RentalProperty or
// SalesProperty based on the entity's concrete type.
public record UpdatePropertyDto(
    string Title,
    string? Description,
    AddressDto Address,
    MoneyDto Price,
    int? Bedrooms,
    int? Bathrooms,
    int? SquareFeet,
    // Rental-only — ignored when updating a SalesProperty
    decimal MonthlyRent = 0,
    decimal SecurityDeposit = 0,
    // Sales-only — ignored when updating a RentalProperty
    decimal ListPrice = 0,
    // Paywall — applies to both
    bool IsPaywalled = false,
    decimal AccessFee = 0
);
