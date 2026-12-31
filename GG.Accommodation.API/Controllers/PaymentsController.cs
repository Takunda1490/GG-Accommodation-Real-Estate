using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PaymentService = GG.Accommodation.Application.Services;

namespace GG.Accommodation.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly PaymentService.IPaymentService _paymentService;
    private readonly IPaynowService _paynowService;

    public PaymentsController(
        PaymentService.IPaymentService paymentService,
        IPaynowService paynowService
    )
    {
        _paymentService = paymentService;
        _paynowService = paynowService;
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

    [HttpPost("{id:guid}/pay")]
    [Authorize(Policy = "TenantOrAdmin")]
    public async Task<ActionResult<PaymentPurchaseResponseDto>> InitiatePayment(
        Guid id,
        [FromBody] InitiatePaymentPurchaseDto dto
    )
    {
        var baseUrl = $"{Request.Scheme}://{Request.Host}";
        var result = await _paymentService.InitiatePaymentPurchaseAsync(
            id,
            User.GetUserId(),
            dto.Email,
            dto.Phone,
            $"{baseUrl}/tenant/payments?payment=return",
            $"{baseUrl}/api/payments/webhook",
            User.GetAppRole()
        );

        if (!result.Success)
            return BadRequest(new { error = result.Error });
        return Ok(result);
    }

    [AllowAnonymous]
    [HttpPost("webhook")]
    public async Task<IActionResult> Webhook()
    {
        var parameters = new Dictionary<string, string>();
        foreach (var key in Request.Form.Keys)
            parameters[key] = Request.Form[key].ToString();

        var isPaid = await _paynowService.ProcessResultNotificationAsync(parameters);
        var reference = parameters.GetValueOrDefault("paynowreference", string.Empty);
        if (!string.IsNullOrEmpty(reference))
            await _paymentService.ConfirmPaymentFromWebhookAsync(reference, isPaid);

        return Ok("OK");
    }
}
