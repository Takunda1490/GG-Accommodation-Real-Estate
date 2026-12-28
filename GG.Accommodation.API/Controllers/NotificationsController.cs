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
        var userId = User.GetUserId();
        var notifications = await _notificationService.GetUnreadAsync(userId);
        return Ok(notifications);
    }

    // GET: api/notifications/unread/count
    // Returns the count of unread notifications for the current user.
    [HttpGet("unread/count")]
    public async Task<ActionResult<int>> GetUnreadCount()
    {
        var userId = User.GetUserId();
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
        var userId = User.GetUserId();
        var notifications = await _notificationService.GetHistoryAsync(userId, page, pageSize);
        return Ok(notifications);
    }

    // GET: api/notifications/paged?page=1&pageSize=20
    // Paged notification history with TotalCount — for NotificationCenter's
    // "Load more" button to know when there's more without a probe request.
    // Same shape as the other /paged endpoints (properties, leases, users).
    [HttpGet("paged")]
    public async Task<ActionResult<PagedResult<NotificationDto>>> GetHistoryPaged(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20
    )
    {
        var userId = User.GetUserId();
        var (items, total) = await _notificationService.GetHistoryPagedAsync(
            userId,
            page,
            pageSize
        );
        return Ok(new PagedResult<NotificationDto>(items, total, page, pageSize));
    }

    // POST: api/notifications/broadcast
    // Admin sends a notification to all users (Role = null) or all users
    // with a given role. Returns { sent: N }.
    [HttpPost("broadcast")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Broadcast([FromBody] BroadcastNotificationRequest request)
    {
        try
        {
            var count = await _notificationService.BroadcastAsync(
                User.GetUserId(),
                request.Title,
                request.Message,
                request.Type,
                request.Role
            );
            return Ok(new { sent = count });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // PATCH: api/notifications/{id}/read
    // Marks a specific notification as read for the current user.
    [HttpPatch("{id:guid}/read")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        var userId = User.GetUserId();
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
        var userId = User.GetUserId();
        var count = await _notificationService.MarkAllAsReadAsync(userId);
        return Ok(count);
    }

    // POST: api/notifications/send
    // Admin sends a notification to a specific user. Creates the
    // Notification row via INotificationService.CreateNotificationAsync.
    [HttpPost("send")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> SendNotification([FromBody] SendNotificationRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title) || string.IsNullOrWhiteSpace(request.Message))
            return BadRequest("Title and Message are required.");

        if (request.Title.Length > 200)
            return BadRequest("Title must be 200 characters or fewer.");
        if (request.Message.Length > 2000)
            return BadRequest("Message must be 2000 characters or fewer.");

        try
        {
            await _notificationService.CreateNotificationAsync(
                request.UserId,
                request.Title,
                request.Message,
                request.Type ?? "General"
            );
            return NoContent();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

        // GET: api/notifications/all?userId=&page=1&pageSize=20
    // Admin paged listing of notifications across all users.
    [HttpGet("all")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<PagedResult<NotificationDto>>> GetAll(
        [FromQuery] Guid? userId = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20
    )
    {
        var role = User.GetAppRole();
        try
        {
            var (items, total) = await _notificationService.GetAllPagedAsync(
                userId,
                page,
                pageSize,
                role
            );
            return Ok(new PagedResult<NotificationDto>(items, total, page, pageSize));
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }
}
