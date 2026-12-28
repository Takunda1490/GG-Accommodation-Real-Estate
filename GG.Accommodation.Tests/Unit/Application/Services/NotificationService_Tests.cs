using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Application.Services;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using Moq;
using Xunit;

namespace GG.Accommodation.Tests.Unit.Application.Services;

public class NotificationService_Tests
{
    private readonly Mock<INotificationRepository> _repoMock;
    private readonly Mock<IUserRepository> _userRepoMock; // add
    private readonly IMapper _mapper;
    private readonly NotificationService _service;

    public NotificationService_Tests()
    {
        _repoMock = new Mock<INotificationRepository>();
        _userRepoMock = new Mock<IUserRepository>(); // add
        var config = new MapperConfiguration(cfg => cfg.CreateMap<Notification, NotificationDto>());
        _mapper = config.CreateMapper();
        _service = new NotificationService(_repoMock.Object, _userRepoMock.Object, _mapper); // add arg
    }

    [Fact]
    public async Task GetUnreadAsync_ReturnsOnlyUnreadNotifications()
    {
        var userId = Guid.NewGuid();
        var notifications = new[]
        {
            CreateNotification(userId, "Unread 1", NotificationType.General, false),
            CreateNotification(userId, "Read 1", NotificationType.General, true),
            CreateNotification(userId, "Unread 2", NotificationType.General, false),
            CreateNotification(Guid.NewGuid(), "Other User", NotificationType.General, false),
        };

        _repoMock
            .Setup(r => r.GetUnreadByUserAsync(userId))
            .ReturnsAsync(notifications.Where(n => n.UserId == userId && !n.IsRead));

        var result = await _service.GetUnreadAsync(userId);

        var unread = result.ToList();
        Assert.Equal(2, unread.Count);
        Assert.All(unread, n => Assert.False(n.IsRead));
    }

    [Fact]
    public async Task GetUnreadCountAsync_ReturnsCorrectCount()
    {
        var userId = Guid.NewGuid();
        _repoMock.Setup(r => r.GetUnreadCountAsync(userId)).ReturnsAsync(2);

        var count = await _service.GetUnreadCountAsync(userId);

        Assert.Equal(2, count);
    }

    [Fact]
    public async Task GetHistoryAsync_ReturnsPaginatedResults()
    {
        var userId = Guid.NewGuid();
        var notifications = Enumerable
            .Range(1, 25)
            .Select(i =>
                CreateNotification(
                    userId,
                    $"Notification {i}",
                    NotificationType.General,
                    i % 2 == 0
                )
            )
            .ToArray();

        _repoMock.Setup(r => r.GetByUserAsync(userId, 1, 10)).ReturnsAsync(notifications.Take(10));
        _repoMock
            .Setup(r => r.GetByUserAsync(userId, 2, 10))
            .ReturnsAsync(notifications.Skip(10).Take(10));
        _repoMock
            .Setup(r => r.GetByUserAsync(userId, 3, 10))
            .ReturnsAsync(notifications.Skip(20).Take(5));

        var page1 = await _service.GetHistoryAsync(userId, page: 1, pageSize: 10);
        var page2 = await _service.GetHistoryAsync(userId, page: 2, pageSize: 10);
        var page3 = await _service.GetHistoryAsync(userId, page: 3, pageSize: 10);

        Assert.Equal(10, page1.Count());
        Assert.Equal(10, page2.Count());
        Assert.Equal(5, page3.Count());
    }

    [Fact]
    public async Task MarkAsReadAsync_ExistingNotification_ReturnsTrue()
    {
        var userId = Guid.NewGuid();
        var notificationId = Guid.NewGuid();
        var notification = CreateNotification(userId, "Test", NotificationType.General, false);
        typeof(AuditableEntity).GetProperty("Id")!.SetValue(notification, notificationId);

        _repoMock.Setup(r => r.GetByIdAsync(notificationId)).ReturnsAsync(notification);
        _repoMock.Setup(r => r.UpdateAsync(notification)).Returns(Task.CompletedTask);

        var result = await _service.MarkAsReadAsync(notificationId, userId);

        Assert.True(result);
        Assert.True(notification.IsRead);
        _repoMock.Verify(r => r.UpdateAsync(notification), Times.Once);
    }

    [Fact]
    public async Task MarkAsReadAsync_WrongUser_ReturnsFalse()
    {
        var userId = Guid.NewGuid();
        var otherUserId = Guid.NewGuid();
        var notificationId = Guid.NewGuid();
        var notification = CreateNotification(otherUserId, "Test", NotificationType.General, false);
        typeof(AuditableEntity).GetProperty("Id")!.SetValue(notification, notificationId);

        _repoMock.Setup(r => r.GetByIdAsync(notificationId)).ReturnsAsync(notification);

        var result = await _service.MarkAsReadAsync(notificationId, userId);

        Assert.False(result);
        Assert.False(notification.IsRead);
        _repoMock.Verify(r => r.UpdateAsync(It.IsAny<Notification>()), Times.Never);
    }

    [Fact]
    public async Task MarkAsReadAsync_NotFound_ReturnsFalse()
    {
        var userId = Guid.NewGuid();
        var notificationId = Guid.NewGuid();

        _repoMock.Setup(r => r.GetByIdAsync(notificationId)).ReturnsAsync((Notification?)null);

        var result = await _service.MarkAsReadAsync(notificationId, userId);

        Assert.False(result);
    }

    [Fact]
    public async Task MarkAllAsReadAsync_UpdatesAllUnread_ReturnsCount()
    {
        var userId = Guid.NewGuid();
        var notifications = new[]
        {
            CreateNotification(userId, "Unread 1", NotificationType.General, false),
            CreateNotification(userId, "Already Read", NotificationType.General, true),
            CreateNotification(userId, "Unread 2", NotificationType.General, false),
        };

        _repoMock
            .Setup(r => r.GetUnreadByUserAsync(userId))
            .ReturnsAsync(notifications.Where(n => !n.IsRead));
        _repoMock.Setup(r => r.UpdateAsync(It.IsAny<Notification>())).Returns(Task.CompletedTask);

        var count = await _service.MarkAllAsReadAsync(userId);

        Assert.Equal(2, count);
        Assert.All(notifications.Where(n => !n.IsRead), n => Assert.True(n.IsRead));
        Assert.True(notifications[1].IsRead);
        _repoMock.Verify(r => r.UpdateAsync(It.IsAny<Notification>()), Times.Exactly(2));
    }

    [Fact]
    public async Task CreateNotificationAsync_ValidType_ReturnsDto()
    {
        var userId = Guid.NewGuid();
        var notification = CreateNotification(userId, "Welcome", NotificationType.Welcome, false);

        _repoMock.Setup(r => r.AddAsync(It.IsAny<Notification>())).Returns(Task.CompletedTask);

        var result = await _service.CreateNotificationAsync(
            userId,
            "Welcome",
            "Welcome message",
            "Welcome"
        );

        Assert.NotNull(result);
        Assert.Equal("Welcome", result.Title);
        Assert.Equal("Welcome message", result.Message);
    }

    private static Notification CreateNotification(
        Guid userId,
        string message,
        NotificationType type,
        bool isRead
    )
    {
        var notification = new Notification(userId, type, "Title", message);
        if (isRead)
        {
            notification.MarkAsRead();
        }
        return notification;
    }
}
