using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Interfaces;

namespace GG.Accommodation.Application.Services;

// Read-only aggregation for the admin dashboard. All 6 stats come from
// SQL — counts via COUNT(*), recent lists via TOP 5 — instead of pulling
// the full tables and slicing client-side.
public class AdminStatsService : IAdminStatsService
{
    private readonly IUserRepository _userRepository;
    private readonly IPropertyRepository _propertyRepository;
    private readonly ILeaseRepository _leaseRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IMapper _mapper;

    public AdminStatsService(
        IUserRepository userRepository,
        IPropertyRepository propertyRepository,
        ILeaseRepository leaseRepository,
        INotificationRepository notificationRepository,
        IMapper mapper
    )
    {
        _userRepository = userRepository;
        _propertyRepository = propertyRepository;
        _leaseRepository = leaseRepository;
        _notificationRepository = notificationRepository;
        _mapper = mapper;
    }

    public async Task<AdminStatsDto> GetStatsAsync(Guid adminUserId)
    {
        var totalUsers = await _userRepository.CountAsync();
        var totalProperties = await _propertyRepository.CountAsync();
        var activeLeases = await _leaseRepository.CountActiveAsync();
        var unreadNotifications = await _notificationRepository.GetUnreadCountAsync(adminUserId);

        var recentProperties = await _propertyRepository.GetRecentAsync(5);
        var recentLeases = await _leaseRepository.GetRecentActiveAsync(5);

        return new AdminStatsDto(
            TotalUsers: totalUsers,
            TotalProperties: totalProperties,
            ActiveLeases: activeLeases,
            UnreadNotifications: unreadNotifications,
            RecentProperties: recentProperties.Select(_mapper.Map<PropertyDto>),
            RecentLeases: recentLeases.Select(_mapper.Map<LeaseDto>)
        );
    }
}
