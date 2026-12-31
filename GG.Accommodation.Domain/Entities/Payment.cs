using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.ValueObjects;

namespace GG.Accommodation.Domain.Entities;

public class Payment : AuditableEntity
{
    public Guid LeaseId { get; private set; }
    public Guid TenantId { get; private set; }
    public Money Amount { get; private set; } = null!;
    public DateTime DueDate { get; private set; }
    public DateTime? PaidDate { get; private set; }
    public PaymentStatus Status { get; private set; }
    public string Period { get; private set; } = null!; // e.g., "2024-01", "Jan 2024"
    public string? TransactionId { get; private set; }
    public string? PaymentMethod { get; private set; }
    public string? Notes { get; private set; }

    // Navigation properties
    public Lease Lease { get; private set; } = null!;
    public User Tenant { get; private set; } = null!;

    private Payment() { } // EF Core

    public Payment(Guid leaseId, Guid tenantId, Money amount, DateTime dueDate, string period)
    {
        LeaseId = leaseId;
        TenantId = tenantId;
        Amount = amount;
        DueDate = dueDate;
        Period = period;
        Status = PaymentStatus.Pending;
    }

    public void MarkAsPaid(string transactionId, string paymentMethod, DateTime? paidDate = null)
    {
        Status = PaymentStatus.Paid;
        PaidDate = paidDate ?? DateTime.UtcNow;
        TransactionId = transactionId;
        PaymentMethod = paymentMethod;
    }

    public void MarkAsFailed(string? notes = null)
    {
        Status = PaymentStatus.Failed;
        Notes = notes;
    }

    public void MarkAsRefunded(string? notes = null)
    {
        Status = PaymentStatus.Refunded;
        Notes = notes;
    }

    public void SetPendingTransaction(string reference)
    {
        TransactionId = reference;
        UpdateTimestamp();
    }

    public void MarkAsOverdue()
    {
        Status = PaymentStatus.Overdue;
        UpdateTimestamp();
    }
}
