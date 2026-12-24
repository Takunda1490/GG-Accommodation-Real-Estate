using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Services;
using GG.Accommodation.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GG.Accommodation.API.Controllers;

// --- Users Controller ---
// REST endpoints for user management (list users, update roles).
// Routes: api/users
[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "AdminOnly")]
public class UsersController : ControllerBase
{
    private readonly IAuthService _authService;

    public UsersController(IAuthService authService)
    {
        _authService = authService;
    }

    // GET: api/users
    // Returns all users in the system. Requires Admin role.
    [HttpGet]
    public async Task<ActionResult<IEnumerable<UserDto>>> GetUsers()
    {
        var users = await _authService.GetAllUsersAsync();
        return Ok(users);
    }

    // GET: api/users/paged?page=1&pageSize=20&search=&role=
    // Paged + searchable user listing. Admin only (class-level policy covers this).
    [HttpGet("paged")]
    public async Task<ActionResult<PagedResult<UserDto>>> GetUsersPaged(
        [FromQuery] string? search = null,
        [FromQuery] string? role = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20
    )
    {
        var (items, total) = await _authService.GetUsersPagedAsync(search, role, page, pageSize);
        return Ok(new PagedResult<UserDto>(items, total, page, pageSize));
    }

    // PATCH: api/users/{id}/role
    // Updates a user's role. Requires Admin role.
    [HttpPatch("{id:guid}/role")]
    public async Task<IActionResult> UpdateUserRole(
        Guid id,
        [FromBody] UpdateUserRoleRequest request
    )
    {
        if (id == User.GetUserId())
            return BadRequest("You cannot change your own role.");

        if (
            !Enum.TryParse<Role>(request.Role, ignoreCase: true, out var newRole)
            || !Enum.IsDefined(typeof(Role), newRole)
        )
        {
            return BadRequest(
                $"Invalid role '{request.Role}'. Valid roles: Agent, Admin, Landlord, Tenant."
            );
        }

        var success = await _authService.UpdateUserRoleAsync(id, newRole);
        if (!success)
            return NotFound($"User with ID {id} not found.");

        return NoContent();
    }

    // PATCH: api/users/{id}
    // Admin edits another user's display name and phone.
    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> UpdateUser(Guid id, [FromBody] UpdateUserDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.FullName))
            return BadRequest("FullName is required.");

        var success = await _authService.UpdateUserProfileAsync(id, dto);
        return success ? NoContent() : NotFound($"User with ID {id} not found.");
    }

    // PATCH: api/users/{id}/status
    // Activates or deactivates a user. Cannot change own status.
    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> SetUserActive(Guid id, [FromBody] SetUserActiveRequest request)
    {
        if (id == User.GetUserId())
            return BadRequest("You cannot change your own status.");

        var success = await _authService.SetUserActiveAsync(id, request.Active);
        return success ? NoContent() : NotFound($"User with ID {id} not found.");
    }

    // DELETE: api/users/{id}
    // Soft-deletes a user. Cannot delete your own account.
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteUser(Guid id)
    {
        if (id == User.GetUserId())
            return BadRequest("You cannot delete your own account.");

        var success = await _authService.DeleteUserAsync(id);
        return success ? NoContent() : NotFound($"User with ID {id} not found.");
    }
}
