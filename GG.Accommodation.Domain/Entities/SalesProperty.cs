using GG.Accommodation.Domain.ValueObjects;

namespace GG.Accommodation.Domain.Entities;

// --- Sales property entity ---
// Extends Property with sale-specific field (list price).
public class SalesProperty : Property
{
    public decimal ListPrice { get; protected set; }

    protected SalesProperty() { }

    public SalesProperty(string title, string? description, Address address, Money price,
        Guid landlordId, Guid? agentId = null, int? bedrooms = null, int? bathrooms = null,
        int? squareFeet = null, decimal listPrice = 0,
        bool isPaywalled = false, decimal accessFee = 0)
        : base(title, description, address, price, global::GG.Accommodation.Domain.Enums.ListingType.Sale, landlordId, agentId,
              bedrooms, bathrooms, squareFeet, isPaywalled, accessFee)
    {
        ListPrice = listPrice;
    }

    // Returns a formatted summary string for sale listings
    public override string GetListingSummary()
    {
        return $"[SALE] {Title} - {ListPrice:C} | {Bedrooms}bd/{Bathrooms}ba | {Address}";
    }

    // Updates the list price
    public void UpdateListPrice(decimal newPrice)
    {
        ListPrice = newPrice;
        UpdateTimestamp();
    }
}
