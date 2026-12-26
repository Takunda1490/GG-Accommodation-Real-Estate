namespace GG.Accommodation.Application.DTOs;

// Aggregate for the admin dashboard. Replaces the 4 separate full-table
// fetches (properties, leases, users, notification count) the old
// AdminDashboard.jsx did then sliced client-side.
//
// RecentProperties: newest 5, primary image only (list DTO).
// RecentLeases: newest 5 with Status == Active.
// UnreadNotifications: the calling admin's own unread count.
public record AdminStatsDto(
    int TotalUsers,
    int TotalProperties,
    int ActiveLeases,
    int UnreadNotifications,
    IEnumerable<PropertyDto> RecentProperties,
    IEnumerable<LeaseDto> RecentLeases
);
