using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GG.Accommodation.Infrastructure.Repositories;

// --- Audit log repository implementation ---
// EF Core data access for AuditLog entities. Append-only in practice.
public class AuditRepository : IAuditRepository
{
    private readonly AppDbContext _context;

    public AuditRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task AddAsync(AuditLog auditLog)
    {
        await _context.AuditLogs.AddAsync(auditLog);
        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<AuditLog>> GetByEntityAsync(string entityType, Guid entityId)
    {
        return await _context
            .AuditLogs
            .Where(e => e.EntityType == entityType && e.EntityId == entityId)
            .OrderByDescending(e => e.Timestamp)
            .ToListAsync();
    }

    public async Task<(IEnumerable<AuditLog> Items, int TotalCount)> GetPagedAsync(
        int page,
        int pageSize,
        string? search = null
    )
    {
        IQueryable<AuditLog> query = _context.AuditLogs.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(e =>
                e.Action.Contains(term)
                || e.EntityType.Contains(term)
                || e.PerformedByEmail.Contains(term));
        }

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(e => e.Timestamp)
            .Skip((Math.Max(page, 1) - 1) * pageSize)
            .Take(Math.Clamp(pageSize, 1, 200))
            .ToListAsync();

        return (items, total);
    }
}