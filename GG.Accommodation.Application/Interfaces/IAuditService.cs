using GG.Accommodation.Application.DTOs;

namespace GG.Accommodation.Application.Interfaces;


// --- Audit service interface ---
// Application-level facade for writing and reading audit entries.
public interface IAuditService
{
    Task LogAsync(
        string entityType,
        Guid entityId,
        string action,
        Guid performedByUserId,
        string performedByEmail,
        string? details = null
    );

    Task<(IEnumerable<AuditLogDto> Items, int TotalCount)> GetPagedAsync(
        int page,
        int pageSize,
        string? search = null
    );
}
