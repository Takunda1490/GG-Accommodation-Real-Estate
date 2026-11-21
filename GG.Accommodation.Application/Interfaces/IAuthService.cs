using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Application.Services;

// --- Authentication service interface ---
public interface IAuthService
{
    Task<string> GetCurrentUserRoleAsync(Guid userId);
    Task<bool> IsUserAuthorizedForPropertyAsync(Guid userId, Guid propertyId, string requiredRole);
    Task<IEnumerable<UserDto>> GetAllUsersAsync();
    Task<bool> UpdateUserRoleAsync(Guid userId, Role newRole);
}
