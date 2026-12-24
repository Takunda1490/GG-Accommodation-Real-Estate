using System.Collections.Generic;
using System.Linq;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.ValueObjects;

namespace GG.Accommodation.Domain.Entities;

// --- Lease entity ---
// Represents a rental agreement between a tenant and landlord for a property.
public class Lease : AuditableEntity
{
    public Guid PropertyId { get; protected set; }
    public Guid TenantId { get; protected set; }
    public Guid LandlordId { get; protected set; }
    public Guid? AgentId { get; protected set; }
    public DateTime StartDate { get; protected set; }
    public DateTime EndDate { get; protected set; }
    public Money MonthlyRent { get; protected set; } = null!;
    public Money SecurityDeposit { get; protected set; } = null!;
    public string Status { get; protected set; } = "Active";

    protected Lease() { }

    public Lease(
        Guid propertyId,
        Guid tenantId,
        Guid landlordId,
        Guid? agentId,
        DateTime startDate,
        DateTime endDate,
        Money monthlyRent,
        Money securityDeposit
    )
    {
        PropertyId = propertyId;
        TenantId = tenantId;
        LandlordId = landlordId;
        AgentId = agentId;
        StartDate = startDate;
        EndDate = endDate;
        MonthlyRent = monthlyRent;
        SecurityDeposit = securityDeposit;
    }

    // Updates lease terms (dates, rent, deposit)
    public void UpdateTerms(
        DateTime startDate,
        DateTime endDate,
        Money monthlyRent,
        Money securityDeposit
    )
    {
        StartDate = startDate;
        EndDate = endDate;
        MonthlyRent = monthlyRent;
        SecurityDeposit = securityDeposit;
        UpdateTimestamp();
    }

    // Changes the lease status (e.g. "active", "expired", "terminated")
    private static readonly string[] AllowedStatuses = { "Active", "Expired", "Terminated" };

    public void ChangeStatus(string status)
    {
        if (string.IsNullOrWhiteSpace(status))
            throw new ArgumentException("Lease status is required.", nameof(status));

        var match = AllowedStatuses.FirstOrDefault(s =>
            s.Equals(status.Trim(), StringComparison.OrdinalIgnoreCase)
        );

        if (match is null)
            throw new ArgumentException(
                $"Invalid lease status '{status}'. Allowed: {string.Join(", ", AllowedStatuses)}.",
                nameof(status)
            );

        Status = match;
        UpdateTimestamp();
    }
}
