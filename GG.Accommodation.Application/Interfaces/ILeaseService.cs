using GG.Accommodation.Application.DTOs;

namespace GG.Accommodation.Application.Services;

// --- Lease service interface ---
public interface ILeaseService
{
    Task<IEnumerable<LeaseDto>> GetLeasesAsync();
    Task<LeaseDto?> GetLeaseByIdAsync(Guid id);
    Task<Guid> CreateLeaseAsync(CreateLeaseDto dto, Guid currentUserId, string currentUserRole);
    Task<IEnumerable<LeaseDto>> GetMyLeasesAsync(Guid currentUserId, string currentUserRole);
    Task<LeaseDto?> GetMyActiveLeaseAsync(Guid currentUserId, string currentUserRole);
    Task<(IEnumerable<LeaseDto> Items, int TotalCount)> GetLeasesPagedAsync(
        string? status,
        string? search,
        int page,
        int pageSize
    );
}
