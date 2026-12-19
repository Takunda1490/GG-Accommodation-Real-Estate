using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.ValueObjects;
using System.Collections.Generic;
using System.Linq;

namespace GG.Accommodation.Domain.Entities;

// --- Abstract base class for all property types (RentalProperty, SalesProperty) ---
// Contains shared property details and image management logic.
public abstract class Property : AuditableEntity
{
    public string Title { get; protected set; } = string.Empty;
    public string? Description { get; protected set; }
    public Address Address { get; protected set; } = null!;
    public Money Price { get; protected set; } = null!;
    public ListingType ListingType { get; protected set; }
    public PropertyStatus Status { get; protected set; } = PropertyStatus.Available;
    public int? Bedrooms { get; protected set; }
    public int? Bathrooms { get; protected set; }
    public int? SquareFeet { get; protected set; }
    public Guid LandlordId { get; protected set; }
    public Guid? AgentId { get; protected set; }
    public bool IsPaywalled { get; protected set; }
    public decimal AccessFee { get; protected set; }
    public ICollection<PropertyImage> Images { get; protected set; } = new List<PropertyImage>();

    protected Property() { }

    protected Property(string title, string? description, Address address, Money price,
        ListingType listingType, Guid landlordId, Guid? agentId = null,
        int? bedrooms = null, int? bathrooms = null, int? squareFeet = null,
        bool isPaywalled = false, decimal accessFee = 0)
    {
        Title = title;
        Description = description;
        Address = address;
        Price = price;
        ListingType = listingType;
        LandlordId = landlordId;
        AgentId = agentId;
        Bedrooms = bedrooms;
        Bathrooms = bathrooms;
        SquareFeet = squareFeet;
        IsPaywalled = isPaywalled;
        AccessFee = accessFee;
    }

    // Enables/disables the paywall and sets the access fee
    public void SetPaywall(bool isPaywalled, decimal accessFee)
    {
        IsPaywalled = isPaywalled;
        AccessFee = isPaywalled ? accessFee : 0m;
        UpdateTimestamp();
    }

    // Subclasses implement their own listing summary format
    public abstract string GetListingSummary();

    // Updates the core property details
    public void UpdateDetails(string title, string? description, Address address, Money price,
        int? bedrooms, int? bathrooms, int? squareFeet)
    {
        Title = title;
        Description = description;
        Address = address;
        Price = price;
        Bedrooms = bedrooms;
        Bathrooms = bathrooms;
        SquareFeet = squareFeet;
        UpdateTimestamp();
    }

    // Changes the property status (Available / Sold / Rented / Pending)
    public void ChangeStatus(PropertyStatus status)
    {
        Status = status;
        UpdateTimestamp();
    }

    // Adds an image to the property
    public void AddImage(string imageUrl, string imageKitFileId, int sortOrder = 0, bool isPrimary = false)
    {
        var image = new PropertyImage(Id, imageUrl, imageKitFileId, sortOrder, isPrimary);
        Images.Add(image);
    }

    // Removes an image by its ID
    public void RemoveImage(Guid imageId)
    {
        var image = Images.FirstOrDefault(i => i.Id == imageId);
        if (image != null)
        {
            Images.Remove(image);
        }
    }
}
