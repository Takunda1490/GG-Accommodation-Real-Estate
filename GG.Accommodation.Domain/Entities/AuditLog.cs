namespace GG.Accommodation.Domain.Entities;

// --- Audit log entry ---
// Immutable-ish record of a privileged/admin mutation: who did what, to which
// entity, and when. Inherits AuditableEntity for Id (+ CreatedAt). No soft-delete
// filter is applied to AuditLogs so history is never hidden.
public class AuditLog : AuditableEntity
{
    public string EntityType { get; private set; } = string.Empty; // e.g. "Payment", "Property", "Lease", "User"
    public Guid EntityId { get; private set; }
    public string Action { get; private set; } = string.Empty; // e.g. "MarkedPaid", "Deleted", "RoleChanged"
    public Guid PerformedByUserId { get; private set; }
    public string PerformedByEmail { get; private set; } = string.Empty;
    public DateTime Timestamp { get; private set; }
    public string? Details { get; private set; } // JSON-serialized diff or free-text note

    private AuditLog() { } // EF Core

    public AuditLog(
        string entityType,
        Guid entityId,
        string action,
        Guid performedByUserId,
        string performedByEmail,
        string? details = null
    )
    {
        EntityType = entityType;
        EntityId = entityId;
        Action = action;
        PerformedByUserId = performedByUserId;
        PerformedByEmail = performedByEmail;
        Timestamp = DateTime.UtcNow;
        Details = details;
    }
}