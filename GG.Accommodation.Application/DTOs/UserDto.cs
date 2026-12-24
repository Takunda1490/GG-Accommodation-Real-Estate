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
// Request body for PATCH /api/users/{id} — admin edits another user's
// display name and phone. Email is the Supabase identity and isn't editable
// here; it must be changed in Supabase Auth.
public record UpdateUserDto(string FullName, string? Phone);

// Request body for PATCH /api/users/{id}/status — activate or deactivate.
public record SetUserActiveRequest(bool Active);
