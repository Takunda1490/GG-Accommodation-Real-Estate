using GG.Accommodation.Domain.ValueObjects;

namespace GG.Accommodation.Domain.Entities;

// --- Listing access entity ---
// Records a user's purchase of access to a paywalled property listing.
// Status tracks the Paynow payment lifecycle (Pending -> Completed/Failed).
public class ListingAccess : AuditableEntity
{
    public Guid UserId { get; private set; }
    public Guid PropertyId { get; private set; }
    public decimal AmountPaid { get; private set; }
    public string Currency { get; private set; } = string.Empty;
    public string? TransactionId { get; private set; } // Paynow reference / transaction ID
    public string? PaymentMethod { get; private set; }
    public DateTime PurchasedAt { get; private set; }
    public ListingAccessStatus Status { get; private set; } = ListingAccessStatus.Pending;

    // Navigation properties
    public User User { get; private set; } = null!;
    public Property Property { get; private set; } = null!;

    private ListingAccess() { } // EF Core

    public ListingAccess(Guid userId, Guid propertyId, Money amountPaid, string paynowReference, string? paymentMethod = null)
    {
        UserId = userId;
        PropertyId = propertyId;
        AmountPaid = amountPaid.Amount;
        Currency = amountPaid.Currency;
        TransactionId = paynowReference;
        PaymentMethod = paymentMethod;
        PurchasedAt = DateTime.UtcNow;
        Status = ListingAccessStatus.Pending;
    }

    public void MarkAsCompleted(string? paymentMethod = null)
    {
        Status = ListingAccessStatus.Completed;
        PaymentMethod = paymentMethod;
        UpdateTimestamp();
    }

    public void MarkAsFailed(string? reason = null)
    {
        Status = ListingAccessStatus.Failed;
        UpdateTimestamp();
    }
}

public enum ListingAccessStatus
{
    Pending,
    Completed,
    Failed
}
