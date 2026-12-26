using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GG.Accommodation.API.Controllers;

// --- Admin stats controller ---
// Single endpoint replacing the 4 full-table dashboard fetches.
// Route: api/admin/stats
[ApiController]
[Route("api/admin/stats")]
[Authorize(Policy = "AdminOnly")]
public class AdminStatsController : ControllerBase
{
    private readonly IAdminStatsService _adminStatsService;

    public AdminStatsController(IAdminStatsService adminStatsService)
    {
        _adminStatsService = adminStatsService;
    }

    // GET: api/admin/stats
    [HttpGet]
    public async Task<ActionResult<AdminStatsDto>> GetStats()
    {
        var stats = await _adminStatsService.GetStatsAsync(User.GetUserId());
        return Ok(stats);
    }
}
