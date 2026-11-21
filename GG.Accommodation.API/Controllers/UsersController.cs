using System.Security.Claims;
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

    // PATCH: api/users/{id}/role
    // Updates a user's role. Requires Admin role.
    [HttpPatch("{id:guid}/role")]
    public async Task<IActionResult> UpdateUserRole(Guid id, [FromBody] UpdateUserRoleRequest request)
    {
        if (!Enum.TryParse<Role>(request.Role, ignoreCase: true, out var newRole))
        {
            return BadRequest($"Invalid role '{request.Role}'. Valid roles: Agent, Admin, Landlord, Tenant.");
        }

        var success = await _authService.UpdateUserRoleAsync(id, newRole);
        if (!success)
        {
            return NotFound($"User with ID {id} not found.");
        }

        return NoContent();
    }

    // Helper: extract current user ID from JWT claims
    private Guid GetCurrentUserId()
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value
            ?? User.FindFirst("userId")?.Value;
        return Guid.Parse(userIdClaim);
    }
}
