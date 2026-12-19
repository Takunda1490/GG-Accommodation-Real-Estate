using GG.Accommodation.Domain.ValueObjects;

namespace GG.Accommodation.Domain.Entities;

// --- Rental property entity ---
// Extends Property with rental-specific fields (monthly rent, security deposit).
public class RentalProperty : Property
{
    public decimal MonthlyRent { get; protected set; }
    public decimal SecurityDeposit { get; protected set; }

    protected RentalProperty() { }

    public RentalProperty(string title, string? description, Address address, Money price,
        Guid landlordId, Guid? agentId = null, int? bedrooms = null, int? bathrooms = null,
        int? squareFeet = null, decimal monthlyRent = 0, decimal securityDeposit = 0,
        bool isPaywalled = false, decimal accessFee = 0)
        : base(title, description, address, price, global::GG.Accommodation.Domain.Enums.ListingType.Rental, landlordId, agentId,
              bedrooms, bathrooms, squareFeet, isPaywalled, accessFee)
    {
        MonthlyRent = monthlyRent;
        SecurityDeposit = securityDeposit;
    }

    // Returns a formatted summary string for rental listings
    public override string GetListingSummary()
    {
        return $"[RENTAL] {Title} - {Price} | ${MonthlyRent:C}/mo | {Address}";
    }

    // Updates rental terms (monthly rent and security deposit)
    public void UpdateRentalTerms(decimal monthlyRent, decimal securityDeposit)
    {
        MonthlyRent = monthlyRent;
        SecurityDeposit = securityDeposit;
        UpdateTimestamp();
    }
}
