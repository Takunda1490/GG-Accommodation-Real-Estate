using GG.Accommodation.Domain.Entities;

namespace GG.Accommodation.Domain.Interfaces;

// --- Audit log repository interface ---
// Data access contract for AuditLog entries.
public interface IAuditRepository
{
    Task AddAsync(AuditLog auditLog);
    Task<IEnumerable<AuditLog>> GetByEntityAsync(string entityType, Guid entityId);
    Task<(IEnumerable<AuditLog> Items, int TotalCount)> GetPagedAsync(int page, int pageSize, string? search = null);
}