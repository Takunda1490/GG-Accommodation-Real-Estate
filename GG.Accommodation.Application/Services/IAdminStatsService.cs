using GG.Accommodation.Application.DTOs;

namespace GG.Accommodation.Application.Services;

public interface IAdminStatsService
{
    // adminUserId is the caller — used for the per-admin unread-count
    // (the other stats are system-wide).
    Task<AdminStatsDto> GetStatsAsync(Guid adminUserId);
}
