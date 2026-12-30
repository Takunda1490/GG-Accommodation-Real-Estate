using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GG.Accommodation.API.Controllers;

// --- Audit log controller ---
// Read-only admin view of the audit trail. Route: api/admin/audit
[ApiController]
[Route("api/admin/audit")]
[Authorize(Policy = "AdminOnly")]
public class AuditLogController : ControllerBase
{
    private readonly IAuditService _auditService;

    public AuditLogController(IAuditService auditService)
    {
        _auditService = auditService;
    }

    // GET: api/admin/audit?page=1&pageSize=20&search=
    // Paged audit log list (newest first). Admin only.
    [HttpGet]
    public async Task<ActionResult<PagedResult<AuditLogDto>>> GetAuditLogs(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null
    )
    {
        var (items, total) = await _auditService.GetPagedAsync(page, pageSize, search);
        return Ok(new PagedResult<AuditLogDto>(items, total, page, pageSize));
    }
}