using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Application.Services;

// --- Property service interface ---
public interface IPropertyService
{
    Task<IEnumerable<PropertyDto>> GetPropertiesAsync(PropertyFilterDto filter, Guid? currentUserId = null);
    Task<IEnumerable<PropertyDto>> GetMyPropertiesAsync(Guid currentUserId, string currentUserRole);
    Task<PropertyDto?> GetPropertyByIdAsync(Guid id);
    Task<Guid> CreateRentalPropertyAsync(
        CreateRentalPropertyDto dto,
        Guid currentUserId,
        string currentUserRole
    );
    Task<Guid> CreateSalesPropertyAsync(
        CreateSalesPropertyDto dto,
        Guid currentUserId,
        string currentUserRole
    );
    Task UpdatePropertyAsync(
        Guid id,
        UpdatePropertyDto dto,
        Guid currentUserId,
        string currentUserRole
    );
    Task DeletePropertyAsync(Guid id, Guid currentUserId, string currentUserRole);
    Task AddImageAsync(
        Guid propertyId,
        string imageUrl,
        string imageKitFileId,
        Guid currentUserId,
        string currentUserRole
    );
    Task RemoveImageAsync(
        Guid propertyId,
        Guid imageId,
        Guid currentUserId,
        string currentUserRole
    );
    Task<(IEnumerable<PropertyDto> Items, int TotalCount)> GetPropertiesPagedAsync(
        ListingType? listingType,
        string? status,
        Guid? landlordId,
        Guid? agentId,
        decimal? minPrice,
        decimal? maxPrice,
        string? location,
        string? search,
        int page,
        int pageSize,
        Guid? currentUserId = null
    );
    Task ChangeStatusAsync(
        Guid id,
        PropertyStatus newStatus,
        Guid currentUserId,
        string currentUserRole
    );

    // Sends a "contact agent" inquiry email to the property's agent (or
    // landlord if no agent is assigned). The caller must be authenticated
    // — the endpoint is AuthenticatedUser policy.
    Task ContactAgentAsync(Guid propertyId, ContactAgentDto dto);
    Task SetPrimaryImageAsync(
        Guid propertyId,
        Guid imageId,
        Guid currentUserId,
        string currentUserRole
    );
}
