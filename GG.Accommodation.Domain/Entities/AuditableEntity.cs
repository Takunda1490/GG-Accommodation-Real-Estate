using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Domain.Entities;

// --- Base class for all domain entities ---
// Provides identity (Id), audit timestamps (CreatedAt, UpdatedAt),
// and soft-delete support (IsDeleted, DeletedAt).
public abstract class AuditableEntity
{
    public Guid Id { get; protected set; }
    public DateTime CreatedAt { get; protected set; }
    public DateTime? UpdatedAt { get; protected set; }
    public bool IsDeleted { get; protected set; }
    public DateTime? DeletedAt { get; protected set; }

    protected AuditableEntity()
    {
        Id = Guid.NewGuid();
        CreatedAt = DateTime.UtcNow;
    }

    protected AuditableEntity(Guid id)
    {
        Id = id;
        CreatedAt = DateTime.UtcNow;
    }

    // Updates the UpdatedAt timestamp
    public void UpdateTimestamp()
    {
        UpdatedAt = DateTime.UtcNow;
    }

    // Marks the entity as deleted (soft delete) without removing from DB
    public void SoftDelete()
    {
        IsDeleted = true;
        DeletedAt = DateTime.UtcNow;
    }
}
