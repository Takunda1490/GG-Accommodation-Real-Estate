using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Application.Services;

public interface ILeaseService
{
    Task<IEnumerable<LeaseDto>> GetLeasesAsync();
    Task<LeaseDto?> GetLeaseByIdAsync(Guid id);
    Task<Guid> CreateLeaseAsync(CreateLeaseDto dto, Guid currentUserId, string currentUserRole);
    Task UpdateLeaseTermsAsync(
        Guid leaseId,
        UpdateLeaseDto dto,
        Guid currentUserId,
        string currentUserRole
    );
    Task<IEnumerable<LeaseDto>> GetMyLeasesAsync(Guid currentUserId, string currentUserRole);
    Task<LeaseDto?> GetMyActiveLeaseAsync(Guid currentUserId, string currentUserRole);
    Task<bool> ChangeLeaseStatusAsync(
        Guid leaseId,
        string status,
        Guid currentUserId,
        string currentUserRole
    );
    Task<(IEnumerable<LeaseDto> Items, int TotalCount)> GetLeasesPagedAsync(
        string? status,
        string? search,
        int page,
        int pageSize,
        string? sort = null,
        string? dir = null
    );
}
