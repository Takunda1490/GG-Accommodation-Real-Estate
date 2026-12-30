using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.ValueObjects;

namespace GG.Accommodation.Application.DTOs;

// --- DTO for property details (read model) ---
public record PropertyDto(
    Guid Id,
    string Title,
    string? Description,
    AddressDto Address,
    MoneyDto Price,
    ListingType ListingType,
    string Status,
    int? Bedrooms,
    int? Bathrooms,
    int? SquareFeet,
    Guid LandlordId,
    Guid? AgentId,
    IReadOnlyList<PropertyImageDto> Images,
    bool IsPaywalled,
    decimal AccessFee,
    decimal MonthlyRent = 0,
    decimal SecurityDeposit = 0,
    decimal ListPrice = 0,
    bool IsRedacted = false
);

// --- Property image DTO ---
public record PropertyImageDto(
    Guid Id,
    string ImageUrl,
    int SortOrder,
    bool IsPrimary
);

// --- Address value DTO ---
public record AddressDto(string Street, string City, string State, string ZipCode);

// --- Money value DTO ---
public record MoneyDto(decimal Amount, string Currency);
