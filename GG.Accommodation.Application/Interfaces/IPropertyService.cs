using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Application.Services;

// --- Property service interface ---
public interface IPropertyService
{
    Task<IEnumerable<PropertyDto>> GetPropertiesAsync(PropertyFilterDto filter);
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
        CreateRentalPropertyDto dto,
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
    Task ChangeStatusAsync(
        Guid id,
        PropertyStatus newStatus,
        Guid currentUserId,
        string currentUserRole
    );
}
