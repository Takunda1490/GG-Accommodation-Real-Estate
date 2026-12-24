using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Application.DTOs;

public record UserDto(
    Guid Id,
    string Email,
    string FullName,
    string? Phone,
    string? AvatarUrl,
    string Role,
    bool IsActive,
    DateTime CreatedAt
);

public record UpdateUserRoleRequest(string Role);
