using System.Security.Claims;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GG.Accommodation.API.Controllers;

// --- Leases Controller ---
// REST endpoints for managing leases.
// Routes: api/leases
[ApiController]
[Route("api/[controller]")]
public class LeasesController : ControllerBase
{
    private readonly ILeaseService _leaseService;

    public LeasesController(ILeaseService leaseService)
    {
        _leaseService = leaseService;
    }

    // GET: api/leases
    // Returns all leases.Admin only.
    [HttpGet]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<IEnumerable<LeaseDto>>> GetLeases()
    {
        var leases = await _leaseService.GetLeasesAsync();
        return Ok(leases);
    }

    // GET: api/leases/{id}
    // Returns a single lease by its ID.
    [HttpGet("{id:guid}")]
    [Authorize(Policy = "AuthenticatedUser")]
    public async Task<ActionResult<LeaseDto>> GetLeaseById(Guid id)
    {
        var lease = await _leaseService.GetLeaseByIdAsync(id);
        if (lease == null)
            return NotFound();
        return Ok(lease);
    }

    // POST: api/leases
    // Creates a new lease. Requires LandlordOrAdmin role.
    [HttpPost]
    [Authorize(Policy = "LandlordOrAdmin")]
    public async Task<ActionResult<Guid>> CreateLease([FromBody] CreateLeaseDto dto)
    {
        var userId = GetCurrentUserId();
        var userRole = GetCurrentUserRole();
        try
        {
            var leaseId = await _leaseService.CreateLeaseAsync(dto, userId, userRole);
            return CreatedAtAction(nameof(GetLeaseById), new { id = leaseId }, leaseId);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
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

    // Helper: extract current user role from JWT claims
    private string GetCurrentUserRole()
    {
        var appRole = User.FindFirst("app_role")?.Value;
        if (!string.IsNullOrWhiteSpace(appRole))
            return appRole;

        return User.FindFirst(ClaimTypes.Role)?.Value
            ?? User.FindFirst("role")?.Value
            ?? string.Empty;
    }

    // GET: api/leases/my
    // Returns leases for current user (landlord sees their properties' leases, tenant sees their leases)
    [HttpGet("my")]
    [Authorize(Policy = "AuthenticatedUser")]
    public async Task<ActionResult<IEnumerable<LeaseDto>>> GetMyLeases()
    {
        var userId = GetCurrentUserId();
        var userRole = GetCurrentUserRole();
        try
        {
            var leases = await _leaseService.GetMyLeasesAsync(userId, userRole);
            return Ok(leases);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    // GET: api/leases/my/active
    // Returns current user's active lease (tenant only)
    [HttpGet("my/active")]
    [Authorize(Policy = "TenantOrAdmin")]
    public async Task<ActionResult<LeaseDto>> GetMyActiveLease()
    {
        var userId = GetCurrentUserId();
        var userRole = GetCurrentUserRole();
        try
        {
            var lease = await _leaseService.GetMyActiveLeaseAsync(userId, userRole);
            if (lease == null)
                return NotFound();
            return Ok(lease);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }
}
