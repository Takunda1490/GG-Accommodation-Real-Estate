using System.Security.Claims;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GG.Accommodation.API.Controllers;

// --- Notifications Controller ---
// REST endpoints for user notifications (unread list, history, mark as read).
// All endpoints require AuthenticatedUser policy.
[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "AuthenticatedUser")]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _notificationService;

    public NotificationsController(INotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    // GET: api/notifications/unread
    // Returns unread notifications for the current user.
    [HttpGet("unread")]
    public async Task<ActionResult<IEnumerable<NotificationDto>>> GetUnread()
    {
        var userId = GetCurrentUserId();
        var notifications = await _notificationService.GetUnreadAsync(userId);
        return Ok(notifications);
    }

    // GET: api/notifications/unread/count
    // Returns the count of unread notifications for the current user.
    [HttpGet("unread/count")]
    public async Task<ActionResult<int>> GetUnreadCount()
    {
        var userId = GetCurrentUserId();
        var count = await _notificationService.GetUnreadCountAsync(userId);
        return Ok(count);
    }

    // GET: api/notifications?page=1&pageSize=20
    // Returns paginated notification history for the current user.
    [HttpGet]
    public async Task<ActionResult<IEnumerable<NotificationDto>>> GetHistory(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20
    )
    {
        var userId = GetCurrentUserId();
        var notifications = await _notificationService.GetHistoryAsync(userId, page, pageSize);
        return Ok(notifications);
    }

    // PATCH: api/notifications/{id}/read
    // Marks a specific notification as read for the current user.
    [HttpPatch("{id:guid}/read")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        var userId = GetCurrentUserId();
        var result = await _notificationService.MarkAsReadAsync(id, userId);
        if (!result)
            return NotFound();
        return NoContent();
    }

    // PATCH: api/notifications/read-all
    // Marks all notifications as read for the current user. Returns the count updated.
    [HttpPatch("read-all")]
    public async Task<ActionResult<int>> MarkAllAsRead()
    {
        var userId = GetCurrentUserId();
        var count = await _notificationService.MarkAllAsReadAsync(userId);
        return Ok(count);
    }

    // Helper: extract current user ID from JWT claims
    private Guid GetCurrentUserId()
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value
            ?? User.FindFirst("userId")?.Value;

        if (string.IsNullOrWhiteSpace(userIdClaim))
            throw new UnauthorizedAccessException("User ID claim not found in token");

        return Guid.Parse(userIdClaim);
    }

    private string GetCurrentUserRole()
    {
        var appRole = User.FindFirst("app_role")?.Value;
        if (!string.IsNullOrWhiteSpace(appRole))
            return appRole;

        return User.FindFirst(ClaimTypes.Role)?.Value
            ?? User.FindFirst("role")?.Value
            ?? string.Empty;
    }
}
