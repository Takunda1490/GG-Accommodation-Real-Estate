namespace GG.Accommodation.Application.DTOs;

internal static class PropertyDtoRedaction
{
    public static PropertyDto Redact(PropertyDto full)
    {
        return new PropertyDto(
            full.Id,
            full.Title,
            null,                                    // Description withheld
            new AddressDto("", full.Address.City, full.Address.State, ""), // street/zip withheld
            full.Price,
            full.ListingType,
            full.Status,
            full.Bedrooms,
            full.Bathrooms,
            full.SquareFeet,
            full.LandlordId,
            full.AgentId,
            full.Images,                             // primary-only (list query already narrows)
            full.IsPaywalled,
            full.AccessFee,
            full.MonthlyRent,
            full.SecurityDeposit,
            full.ListPrice,
            true                                     // IsRedacted
        );
    }
}
