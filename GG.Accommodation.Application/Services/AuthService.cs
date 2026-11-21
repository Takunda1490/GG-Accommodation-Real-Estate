using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using AutoMapper;

namespace GG.Accommodation.Application.Services;

// --- Authentication/authorization service ---
// Provides role lookup and property access checks.
public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IPropertyRepository _propertyRepository;
    private readonly IMapper _mapper;

    public AuthService(IUserRepository userRepository, IPropertyRepository propertyRepository, IMapper mapper)
    {
        _userRepository = userRepository;
        _propertyRepository = propertyRepository;
        _mapper = mapper;
    }

    // Returns the role name for a given user ID
    public async Task<string> GetCurrentUserRoleAsync(Guid userId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        return user?.Role.ToString() ?? string.Empty;
    }

    // Checks whether a user is authorized to perform an action on a property
    public async Task<bool> IsUserAuthorizedForPropertyAsync(Guid userId, Guid propertyId, string requiredRole)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null) return false;

        var property = await _propertyRepository.GetByIdAsync(propertyId);
        if (property == null) return false;

        // Admins and users with the required role are authorized
        if (user.Role.ToString() == requiredRole || user.Role.ToString() == nameof(Role.Admin))
            return true;

        // Landlords/agents who own or are assigned to the property are authorized
        if (property.LandlordId == userId || property.AgentId == userId)
            return true;

        return false;
    }

    // Returns all users in the system
    public async Task<IEnumerable<UserDto>> GetAllUsersAsync()
    {
        var users = await _userRepository.GetAllAsync();
        return _mapper.Map<IEnumerable<UserDto>>(users);
    }

    // Updates a user's role
    public async Task<bool> UpdateUserRoleAsync(Guid userId, Role newRole)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null) return false;

        // Use reflection to set the protected Role property
        var roleProperty = typeof(User).GetProperty("Role",
            System.Reflection.BindingFlags.Public |
            System.Reflection.BindingFlags.NonPublic |
            System.Reflection.BindingFlags.Instance);

        if (roleProperty != null && roleProperty.CanWrite)
        {
            roleProperty.SetValue(user, newRole);
        }

        user.UpdateTimestamp();
        await _userRepository.UpdateAsync(user);
        return true;
    }
}
