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
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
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

    // GET: api/payments?status=Pending&search=&page=1&pageSize=20
    // Returns a paged list of all payments. Admin only.
    [HttpGet]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<object>> GetAllPayments(
        [FromQuery] string? status = null,
        [FromQuery] string? search = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? sort = null,
        [FromQuery] string? dir = null
    )
    {
        var userRole = User.GetAppRole();
        try
        {
            var (items, total) = await _paymentService.GetAllPaymentsAsync(
                status,
                search,
                page,
                pageSize,
                userRole,
                sort,
                dir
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

    // PATCH: api/payments/{id}/mark-paid
    [HttpPatch("{id:guid}/mark-paid")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> MarkPaid([FromBody] MarkPaymentPaidRequest request, Guid id)
    {
        var userRole = User.GetAppRole();
        var ok = await _paymentService.MarkPaymentAsPaidAsync(
            id,
            request.TransactionId,
            request.PaymentMethod,
            userRole
        );
        if (!ok)
            return NotFound();
        return NoContent();
    }

    // PATCH: api/payments/{id}/refund
    [HttpPatch("{id:guid}/refund")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Refund([FromBody] RefundPaymentRequest request, Guid id)
    {
        var userRole = User.GetAppRole();
        var ok = await _paymentService.MarkPaymentAsRefundedAsync(id, request.Notes, userRole);
        if (!ok)
            return NotFound();
        return NoContent();
    }

    // PATCH: api/payments/{id}/mark-failed
    [HttpPatch("{id:guid}/mark-failed")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> MarkFailed(
        [FromBody] MarkPaymentFailedRequest request,
        Guid id
    )
    {
        var userRole = User.GetAppRole();
        var ok = await _paymentService.MarkPaymentAsFailedAsync(id, request.Notes, userRole);
        if (!ok)
            return NotFound();
        return NoContent();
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
}
