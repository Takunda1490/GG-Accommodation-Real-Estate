using System.Security.Claims;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Application.Services;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GG.Accommodation.API.Controllers;

// --- Properties Controller ---
// REST endpoints for managing properties (CRUD, image upload/delete).
// Routes: api/properties
[ApiController]
[Route("api/[controller]")]
public class PropertiesController : ControllerBase
{
    private readonly IPropertyService _propertyService;
    private readonly IImageService _imageService;
    private readonly IListingAccessService _listingAccessService;

    public PropertiesController(
        IPropertyService propertyService,
        IImageService imageService,
        IListingAccessService listingAccessService
    )
    {
        _propertyService = propertyService;
        _imageService = imageService;
        _listingAccessService = listingAccessService;
    }

    // GET: api/properties?listingType=Rental&status=Available&landlordId=...
    // Returns all properties matching optional filter criteria.
    // Anonymous — the browse grid is a public shop window. Detail (GET {id})
    // stays AuthenticatedUser so the paywall gate and the "sign in to view"
    // flow both work.
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<PropertyDto>>> GetProperties(
        [FromQuery] PropertyFilterDto filter
    )
    {
        Guid? uid = TryGetUserId(User);
        var properties = await _propertyService.GetPropertiesAsync(filter, uid);
        return Ok(properties);
    }

    // Resolves the caller's id from the JWT, or null when anonymous.
    private static Guid? TryGetUserId(ClaimsPrincipal user)
    {
        var raw =
            user.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? user.FindFirst("sub")?.Value;
        return raw is { Length: > 0 } s && Guid.TryParse(s, out var g) ? g : null;
    }

    // GET: api/properties/paged?page=1&pageSize=20&listingType=&status=&...
    // Paged, filtered listing. Returns PagedResult<PropertyDto> so the
    // Browse UI can render a pager without a second count request.
    // AllowAnonymous — same as GetProperties.
    [HttpGet("paged")]
    [AllowAnonymous]
    public async Task<ActionResult<PagedResult<PropertyDto>>> GetPropertiesPaged(
        [FromQuery] ListingType? listingType = null,
        [FromQuery] string? status = null,
        [FromQuery] Guid? landlordId = null,
        [FromQuery] Guid? agentId = null,
        [FromQuery] decimal? minPrice = null,
        [FromQuery] decimal? maxPrice = null,
        [FromQuery] string? location = null,
        [FromQuery] string? search = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20
    )
    {
        var (items, total) = await _propertyService.GetPropertiesPagedAsync(
            listingType,
            status,
            landlordId,
            agentId,
            minPrice,
            maxPrice,
            location,
            search,
            page,
            pageSize,
            TryGetUserId(User)
        );
        return Ok(new PagedResult<PropertyDto>(items, total, page, pageSize));
    }

    // GET: api/properties/{id}
    // Returns a single property by its ID.
    // If the property is paywalled and the user has no access, returns 403.
    [HttpGet("{id:guid}")]
    [Authorize(Policy = "AuthenticatedUser")]
    public async Task<ActionResult<PropertyDto>> GetPropertyById(Guid id)
    {
        var property = await _propertyService.GetPropertyByIdAsync(id);
        if (property == null)
            return NotFound();

        // Gate paywalled properties: require completed access
        if (property.IsPaywalled)
        {
            var userId = User.GetUserId();
            var hasAccess = await _listingAccessService.CheckAccessAsync(userId, id);
            if (!hasAccess.HasAccess)
                return StatusCode(
                    StatusCodes.Status403Forbidden,
                    new { error = "Access to this listing requires a purchase." }
                );
        }

        return Ok(property);
    }

    // POST: api/properties/rental
    // Creates a new rental property. Requires LandlordOrAgentOrAdmin role.
    [HttpPost("rental")]
    [Authorize(Policy = "LandlordOrAgentOrAdmin")]
    public async Task<ActionResult<Guid>> CreateRentalProperty(
        [FromBody] CreateRentalPropertyDto dto
    )
    {
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
        try
        {
            var propertyId = await _propertyService.CreateRentalPropertyAsync(
                dto,
                userId,
                userRole
            );
            return CreatedAtAction(nameof(GetPropertyById), new { id = propertyId }, propertyId);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    // POST: api/properties/sales
    // Creates a new sales property. Requires LandLordOrAgentOrAdmin role.
    [HttpPost("sales")]
    [Authorize(Policy = "LandlordOrAgentOrAdmin")]
    public async Task<ActionResult<Guid>> CreateSalesProperty([FromBody] CreateSalesPropertyDto dto)
    {
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
        try
        {
            var propertyId = await _propertyService.CreateSalesPropertyAsync(dto, userId, userRole);
            return CreatedAtAction(nameof(GetPropertyById), new { id = propertyId }, propertyId);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    // PUT: api/properties/{id}
    // Updates an existing property — rental or sales. Unified DTO carries. both rental-only (MonthlyRent, SecurityDeposit) and sales-only(ListPrice) fields; the service dispatches based on the entity type.Requires LandlordOrAgentOrAdmin role.

    [HttpPut("{id:guid}")]
    [Authorize(Policy = "LandlordOrAgentOrAdmin")]
    public async Task<IActionResult> UpdateProperty(Guid id, [FromBody] UpdatePropertyDto dto)
    {
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
        try
        {
            await _propertyService.UpdatePropertyAsync(id, dto, userId, userRole);
            return NoContent();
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

    // DELETE: api/properties/{id}
    // Soft-deletes a property. Requires LandLordOrAgentOrAdmin role.
    [HttpDelete("{id:guid}")]
    [Authorize(Policy = "LandlordOrAgentOrAdmin")]
    public async Task<IActionResult> DeleteProperty(Guid id)
    {
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
        try
        {
            await _propertyService.DeletePropertyAsync(id, userId, userRole);
            return NoContent();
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

    // PATCH: api/properties/{id}/status
    // Changes a property's status. Valid: Available, Sold, Rented, Pending.
    [HttpPatch("{id:guid}/status")]
    [Authorize(Policy = "LandlordOrAgentOrAdmin")]
    public async Task<IActionResult> ChangePropertyStatus(
        Guid id,
        [FromBody] SetPropertyStatusRequest request
    )
    {
        if (
            !Enum.TryParse<PropertyStatus>(request.Status, ignoreCase: true, out var newStatus)
            || !Enum.IsDefined(newStatus)
        )
        {
            return BadRequest(
                $"Invalid status '{request.Status}'. Valid: Available, Sold, Rented, Pending."
            );
        }

        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
        try
        {
            await _propertyService.ChangeStatusAsync(id, newStatus, userId, userRole);
            return NoContent();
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

    // POST: api/properties/{id}/contact-agent
    // Sends an inquiry email to the property's agent (or landlord if no
    // agent is assigned). Requires AuthenticatedUser — any logged-in user
    // can contact about any property.
    [HttpPost("{id:guid}/contact-agent")]
    [Authorize(Policy = "AuthenticatedUser")]
    public async Task<IActionResult> ContactAgent(Guid id, [FromBody] ContactAgentDto dto)
    {
        try
        {
            await _propertyService.ContactAgentAsync(id, dto);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // POST: api/properties/{id}/images
    // Uploads an image for a property via ImageKit. Requires LandLordAgentOrAdmin role.
    [HttpPost("{id:guid}/images")]
    [Authorize(Policy = "LandlordOrAgentOrAdmin")]
    public async Task<IActionResult> UploadImage(Guid id, IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest("No file uploaded");

        var userId = User.GetUserId();
        var userRole = User.GetAppRole();

        try
        {
            using var stream = file.OpenReadStream();
            var imageUrl = await _imageService.UploadImageAsync(
                stream,
                file.FileName,
                file.ContentType
            );

            // Extract file ID from URL for ImageKit deletion later
            var uri = new Uri(imageUrl);
            var path = uri.AbsolutePath.TrimStart('/');
            var fileId = path.Split('/').LastOrDefault() ?? string.Empty;

            // Add to property
            await _propertyService.AddImageAsync(id, imageUrl, fileId, userId, userRole);

            return Ok(new { imageUrl, fileId });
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

    // DELETE: api/properties/{id}/images/{imageId}
    // Deletes a property image from both ImageKit and the database. Requires LandlordOrAgentOrAdmin role.
    [HttpDelete("{id:guid}/images/{imageId:guid}")]
    [Authorize(Policy = "LandlordOrAgentOrAdmin")]
    public async Task<IActionResult> DeleteImage(Guid id, Guid imageId)
    {
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();

        try
        {
            await _propertyService.RemoveImageAsync(id, imageId, userId, userRole);
            return NoContent();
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

    // GET: api/properties/my
    // Returns properties owned by current user (landlord/agent)
    [HttpGet("my")]
    [Authorize(Policy = "LandlordOrAgentOrAdmin")]
    public async Task<ActionResult<IEnumerable<PropertyDto>>> GetMyProperties()
    {
        var userId = User.GetUserId();
        var userRole = User.GetAppRole();
        try
        {
            var properties = await _propertyService.GetMyPropertiesAsync(userId, userRole);
            return Ok(properties);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    [HttpPatch("{id:guid}/images/{imageId:guid}/primary")]
    [Authorize(Policy = "LandlordOrAgentOrAdmin")]
    public async Task<IActionResult> SetPrimaryImage(Guid id, Guid imageId)
    {
        try
        {
            await _propertyService.SetPrimaryImageAsync(
                id,
                imageId,
                User.GetUserId(),
                User.GetAppRole()
            );
            return NoContent();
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
}
