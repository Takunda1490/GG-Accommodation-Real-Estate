namespace GG.Accommodation.Application.DTOs;

// --- DTO for a single audit log entry (read model) ---
public record AuditLogDto(
    Guid Id,
    string EntityType,
    Guid EntityId,
    string Action,
    Guid PerformedByUserId,
    string PerformedByEmail,
    DateTime Timestamp,
    string? Details
);