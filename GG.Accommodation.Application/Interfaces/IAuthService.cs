using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Application.Services;

// --- Authentication service interface ---
public interface IAuthService
{
    Task<string> GetCurrentUserRoleAsync(Guid userId);
    Task<bool> IsUserAuthorizedForPropertyAsync(Guid userId, Guid propertyId, string requiredRole);
    Task<IEnumerable<UserDto>> GetAllUsersAsync();
    Task<(IEnumerable<UserDto> Items, int TotalCount)> GetUsersPagedAsync(
        string? search,
        string? role,
        int page,
        int pageSize
    );
    Task<bool> UpdateUserProfileAsync(Guid id, UpdateUserDto dto);
    Task<bool> SetUserActiveAsync(Guid id, bool active);
    Task<bool> DeleteUserAsync(Guid id);
    Task<bool> UpdateUserRoleAsync(Guid userId, Role newRole);
}
