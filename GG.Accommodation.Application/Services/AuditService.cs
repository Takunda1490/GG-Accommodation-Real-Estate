using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Interfaces;

namespace GG.Accommodation.Application.Services;

// --- Audit service implementation ---
// Thin facade over IAuditRepository. Services call LogAsync after a successful
// mutation; the admin endpoint reads entries back via GetPagedAsync.
public class AuditService : IAuditService
{
    private readonly IAuditRepository _auditRepository;
    private readonly IMapper _mapper;

    public AuditService(IAuditRepository auditRepository, IMapper mapper)
    {
        _auditRepository = auditRepository;
        _mapper = mapper;
    }

    public async Task LogAsync(
        string entityType,
        Guid entityId,
        string action,
        Guid performedByUserId,
        string performedByEmail,
        string? details = null
    )
    {
        var entry = new AuditLog(
            entityType,
            entityId,
            action,
            performedByUserId,
            performedByEmail,
            details
        );
        await _auditRepository.AddAsync(entry);
    }

    public async Task<(IEnumerable<AuditLogDto> Items, int TotalCount)> GetPagedAsync(
        int page,
        int pageSize,
        string? search = null
    )
    {
        var (items, total) = await _auditRepository.GetPagedAsync(page, pageSize, search);
        return (_mapper.Map<IEnumerable<AuditLogDto>>(items), total);
    }
}