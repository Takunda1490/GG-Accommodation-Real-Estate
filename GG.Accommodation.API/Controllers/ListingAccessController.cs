using System.Security.Claims;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Application.Services;
using GG.Accommodation.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GG.Accommodation.API.Controllers;

// --- Listing Access Controller ---
// Handles pay-to-view access for paywalled property listings via Paynow (Zimbabwe).
// Routes: api/listing-access
[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "AuthenticatedUser")]
public class ListingAccessController : ControllerBase
{
    private readonly IListingAccessService _listingAccessService;
    private readonly IPaynowService _paynowService;

    public ListingAccessController(
        IListingAccessService listingAccessService,
        IPaynowService paynowService
    )
    {
        _listingAccessService = listingAccessService;
        _paynowService = paynowService;
    }

    // GET: api/listing-access/check/{propertyId}
    // Returns whether the current user can view full details of a paywalled property.
    [HttpGet("check/{propertyId:guid}")]
    public async Task<ActionResult<PropertyAccessCheckDto>> CheckAccess(Guid propertyId)
    {
        var userId = User.GetUserId();
        var access = await _listingAccessService.CheckAccessAsync(userId, propertyId);
        return Ok(access);
    }

    // POST: api/listing-access/purchase
    // Initiates a Paynow payment for listing access and returns the redirect URL.
    [HttpPost("purchase")]
    public async Task<ActionResult<PurchaseListingAccessResponseDto>> Purchase(
        [FromBody] PurchaseListingAccessDto dto
    )
    {
        var userId = User.GetUserId();

        // Build return/result URLs
        var baseUrl = Request.Headers["Origin"].ToString() ?? $"{Request.Scheme}://{Request.Host}";
        var returnUrl = $"{baseUrl}/properties/{dto.PropertyId}?payment=return";
        var resultUrl = $"{Request.Scheme}://{Request.Host}/api/listing-access/webhook";

        var result = await _listingAccessService.InitiatePurchaseAsync(
            userId,
            dto.PropertyId,
            dto.Email,
            dto.Phone,
            returnUrl,
            resultUrl
        );

        if (!result.Success)
            return BadRequest(new { error = result.Error });

        return Ok(result);
    }

    // POST: api/listing-access/webhook
    // Paynow server-to-server result notification (result URL).
    [AllowAnonymous]
    [HttpPost("webhook")]
    public async Task<IActionResult> Webhook()
    {
        // Read form parameters posted by Paynow
        var parameters = new Dictionary<string, string>();
        foreach (var key in Request.Form.Keys)
        {
            parameters[key] = Request.Form[key].ToString();
        }

        var isPaid = await _paynowService.ProcessResultNotificationAsync(parameters);

        var paynowReference = parameters.GetValueOrDefault("paynowreference", string.Empty);
        if (!string.IsNullOrEmpty(paynowReference))
        {
            await _listingAccessService.ConfirmPurchaseAsync(paynowReference, isPaid);
        }

        // Paynow expects a plain-text "OK" response
        return Ok("OK");
    }

    // GET: api/listing-access/my
    // Returns listing access records for the current user.
    [HttpGet("my")]
    public async Task<ActionResult<IEnumerable<ListingAccessDto>>> GetMyAccess()
    {
        var userId = User.GetUserId();
        var accesses = await _listingAccessService.GetAccessByUserAsync(userId);
        return Ok(accesses);
    }

    // GET: api/listing-access/property/{propertyId}
    // Returns listing access records for a property (owner/admin only).
    [HttpGet("property/{propertyId:guid}")]
    [Authorize(Policy = "AgentOrAdmin")]
    public async Task<ActionResult<IEnumerable<ListingAccessDto>>> GetAccessByProperty(
        Guid propertyId
    )
    {
        var accesses = await _listingAccessService.GetAccessByPropertyAsync(propertyId);
        return Ok(accesses);
    }
}
