using System.Security.Claims;
using GG.Accommodation.Application.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PaymentService = GG.Accommodation.Application.Services;

namespace GG.Accommodation.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly PaymentService.IPaymentService _paymentService;

    public PaymentsController(PaymentService.IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    // GET: api/payments/my
    // Returns payment history for current tenant
    [HttpGet("my")]
    [Authorize(Policy = "TenantOrAdmin")]
    public async Task<ActionResult<IEnumerable<PaymentDto>>> GetMyPayments()
    {
        var userId = GetCurrentUserId();
        var userRole = GetCurrentUserRole();
        try
        {
            var payments = await _paymentService.GetMyPaymentsAsync(userId, userRole);
            return Ok(payments);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    // GET: api/payments?status=Pending&page=1&pageSize=20
    // Returns a paged list of all payments. Admin only.
    [HttpGet]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<object>> GetAllPayments(
        [FromQuery] string? status = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20
    )
    {
        var userRole = GetCurrentUserRole();
        try
        {
            var (items, total) = await _paymentService.GetAllPaymentsAsync(
                status,
                page,
                pageSize,
                userRole
            );
            return Ok(
                new
                {
                    items,
                    totalCount = total,
                    page,
                    pageSize,
                }
            );
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    // GET: api/payments/stats
    // Returns payment totals and per-status counts. Admin only.
    [HttpGet("stats")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<object>> GetPaymentStats()
    {
        var totalPaid = await _paymentService.GetTotalPaidAsync();
        var counts = await _paymentService.GetStatusCountsAsync();
        return Ok(new { totalPaid, counts });
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value
            ?? User.FindFirst("userId")?.Value;
        return Guid.Parse(userIdClaim);
    }

    private string GetCurrentUserRole()
    {
        // Check the "app_role" claim first (populated from app_metadata.app_role by JWT middleware)
        var appRole = User.FindFirst("app_role")?.Value;
        if (!string.IsNullOrWhiteSpace(appRole))
            return appRole;

        // Fall back to standard role claims
        return User.FindFirst(ClaimTypes.Role)?.Value
            ?? User.FindFirst("role")?.Value
            ?? string.Empty;
    }
}
