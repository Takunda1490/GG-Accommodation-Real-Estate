using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Application.DTOs;

// --- DTO for filtering properties on the browse/search page ---
public record PropertyFilterDto(
    ListingType? ListingType,
    string? Status,
    Guid? LandlordId,
    Guid? AgentId,
    int? MinBedrooms,
    decimal? MinPrice,
    decimal? MaxPrice,
    string? Location,      
    string? Search,
    int Page = 1,
    int PageSize = 20
);
