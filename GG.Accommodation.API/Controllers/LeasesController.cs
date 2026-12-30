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

    [HttpGet("paged")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<PagedResult<LeaseDto>>> GetLeasesPaged(
        [FromQuery] string? status = null,
        [FromQuery] string? search = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? sort = null,
        [FromQuery] string? dir = null
    )
    {
        var (items, total) = await _leaseService.GetLeasesPagedAsync(
            status,
            search,
            page,
            pageSize,
            sort,
            dir
        );
        return Ok(new PagedResult<LeaseDto>(items, total, page, pageSize));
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
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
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

    // PUT: api/leases/{id}/terms
    // Updates a lease's terms (dates, rent, deposit). Landlord, assigned agent,
    // or admin.
    [HttpPut("{id:guid}/terms")]
    [Authorize(Policy = "LandlordOrAgentOrAdmin")]
    public async Task<IActionResult> UpdateLeaseTerms(Guid id, [FromBody] UpdateLeaseDto dto)
    {
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
        try
        {
            await _leaseService.UpdateLeaseTermsAsync(id, dto, userId, userRole);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound($"Lease with ID {id} not found.");
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    // GET: api/leases/my
    // Returns leases for current user (landlord sees their properties' leases, tenant sees their leases)
    [HttpGet("my")]
    [Authorize(Policy = "AuthenticatedUser")]
    public async Task<ActionResult<IEnumerable<LeaseDto>>> GetMyLeases()
    {
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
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
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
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

    // PATCH: api/leases/{id}/status
    // Admin changes a lease's status. Valid: Active, Expired, Terminated.
    [HttpPatch("{id:guid}/status")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> ChangeLeaseStatus(
        Guid id,
        [FromBody] SetLeaseStatusRequest request
    )
    {
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
        try
        {
            var success = await _leaseService.ChangeLeaseStatusAsync(
                id,
                request.Status,
                userId,
                userRole
            );
            return success ? NoContent() : NotFound($"Lease with ID {id} not found.");
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }
}
