using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Application.Interfaces;

namespace GG.Accommodation.Application.Services;

// --- Authentication/authorization service ---
// Provides role lookup and property access checks.
public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IPropertyRepository _propertyRepository;
    private readonly IMapper _mapper;
    private readonly IAuditService _auditService;
    private readonly ICurrentUser _currentUser;

    public AuthService(
        IUserRepository userRepository,
        IPropertyRepository propertyRepository,
        IMapper mapper,
        IAuditService auditService,
        ICurrentUser currentUser
    )
    {
        _userRepository = userRepository;
        _propertyRepository = propertyRepository;
        _mapper = mapper;
        _auditService = auditService;
        _currentUser = currentUser;
    }

    // Returns the role name for a given user ID
    public async Task<string> GetCurrentUserRoleAsync(Guid userId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        return user?.Role.ToString() ?? string.Empty;
    }

    // Checks whether a user is authorized to perform an action on a property
    public async Task<bool> IsUserAuthorizedForPropertyAsync(
        Guid userId,
        Guid propertyId,
        string requiredRole
    )
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
            return false;

        var property = await _propertyRepository.GetByIdAsync(propertyId);
        if (property == null)
            return false;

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
        if (user == null)
            return false;

        user.ChangeRole(newRole);
        await _userRepository.UpdateAsync(user);
        await LogAuditAsync("User", userId, $"RoleChangedTo:{newRole}", null);
        return true;
    }

    public async Task<(IEnumerable<UserDto> Items, int TotalCount)> GetUsersPagedAsync(
        string? search,
        string? role,
        int page,
        int pageSize
    )
    {
        Role? roleEnum = null;
        if (
            !string.IsNullOrWhiteSpace(role)
            && Enum.TryParse<Role>(role, ignoreCase: true, out var parsed)
            && Enum.IsDefined(parsed)
        )
        {
            roleEnum = parsed;
        }

        var (users, total) = await _userRepository.GetPagedAsync(search, roleEnum, page, pageSize);
        return (_mapper.Map<IEnumerable<UserDto>>(users), total);
    }

    public async Task<bool> UpdateUserProfileAsync(Guid id, UpdateUserDto dto)
    {
        var user = await _userRepository.GetByIdAsync(id);
        if (user == null)
            return false;

        // UpdateProfile writes all three fields (name, phone, avatar).
        // Preserve the current avatar since this endpoint only edits name/phone.
        user.UpdateProfile(dto.FullName, dto.Phone, user.AvatarUrl);
        await _userRepository.UpdateAsync(user);
        return true;
    }

    public async Task<bool> SetUserActiveAsync(Guid id, bool active)
    {
        var user = await _userRepository.GetByIdAsync(id);
        if (user == null)
            return false;

        user.SetActive(active);
        await _userRepository.UpdateAsync(user);
        await LogAuditAsync("User", id, active ? "Activated" : "Deactivated", null);
        return true;
    }

    public async Task<bool> DeleteUserAsync(Guid id)
    {
        var user = await _userRepository.GetByIdAsync(id);
        if (user == null)
            return false;

        await _userRepository.DeleteAsync(id);
        await LogAuditAsync("User", id, "Deleted", null);
        return true;
    }

    private async Task LogAuditAsync(string entityType, Guid entityId, string action, string? details)
    {
        var userId = _currentUser.UserId;
        if (userId is not Guid uid) return;
        await _auditService.LogAsync(
            entityType,
            entityId,
            action,
            uid,
            _currentUser.Email ?? string.Empty,
            details
        );
    }
}
