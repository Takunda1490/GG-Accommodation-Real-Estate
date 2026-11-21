using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.ValueObjects;
using Xunit;

namespace GG.Accommodation.Tests.Unit.Domain.Entities;

public class Property_StateTransitions_Tests
{
    private readonly Guid _landlordId = Guid.NewGuid();
    private readonly Address _address = new("123 Main St", "Seattle", "WA", "98101");
    private readonly Money _price = new(500000m, "USD");

    [Fact]
    public void RentalProperty_InitialState_IsAvailable()
    {
        var property = new RentalProperty(
            "Test", "Desc", _address, _price, _landlordId, null, 2, 1, 1000,
            2400m, 4800m);

        Assert.Equal(PropertyStatus.Available, property.Status);
        Assert.Equal(ListingType.Rental, property.ListingType);
    }

    [Fact]
    public void SalesProperty_InitialState_IsAvailable()
    {
        var property = new SalesProperty(
            "Test", "Desc", _address, _price, _landlordId, null, 3, 2, 1500,
            525000m);

        Assert.Equal(PropertyStatus.Available, property.Status);
        Assert.Equal(ListingType.Sale, property.ListingType);
    }

    [Theory]
    [InlineData(PropertyStatus.Available, PropertyStatus.Sold)]
    [InlineData(PropertyStatus.Available, PropertyStatus.Rented)]
    [InlineData(PropertyStatus.Available, PropertyStatus.Pending)]
    [InlineData(PropertyStatus.Pending, PropertyStatus.Sold)]
    [InlineData(PropertyStatus.Pending, PropertyStatus.Rented)]
    [InlineData(PropertyStatus.Rented, PropertyStatus.Available)]
    public void ChangeStatus_ValidTransitions_UpdatesStatus(PropertyStatus from, PropertyStatus to)
    {
        var property = new RentalProperty(
            "Test", "Desc", _address, _price, _landlordId, null, 2, 1, 1000,
            2400m, 4800m);
        property.ChangeStatus(from);

        property.ChangeStatus(to);

        Assert.Equal(to, property.Status);
    }

    [Fact]
    public void UpdateDetails_ChangesAllFields_UpdatesTimestamp()
    {
        var property = new RentalProperty(
            "Old Title", "Old Desc", _address, _price, _landlordId, null, 2, 1, 1000,
            2400m, 4800m);
        var originalUpdated = property.UpdatedAt;

        Thread.Sleep(10);
        property.UpdateDetails(
            "New Title", "New Desc",
            new Address("456 Oak Ave", "Portland", "OR", "97201"),
            new Money(600000m, "USD"),
            3, 2, 1500);

        Assert.Equal("New Title", property.Title);
        Assert.Equal("New Desc", property.Description);
        Assert.Equal("Portland", property.Address.City);
        Assert.Equal(600000m, property.Price.Amount);
        Assert.Equal(3, property.Bedrooms);
        Assert.Equal(2, property.Bathrooms);
        Assert.Equal(1500, property.SquareFeet);
        Assert.True(property.UpdatedAt > originalUpdated);
    }

    [Fact]
    public void AddImage_AddsToCollection_SetsPrimaryForFirst()
    {
        var property = new RentalProperty(
            "Test", "Desc", _address, _price, _landlordId, null, 2, 1, 1000,
            2400m, 4800m);

        property.AddImage("https://img1.jpg", "file1", 0, false);
        property.AddImage("https://img2.jpg", "file2", 1, false);
        property.AddImage("https://img3.jpg", "file3", 2, true);

        Assert.Equal(3, property.Images.Count);
        Assert.False(property.Images.ElementAt(0).IsPrimary);
        Assert.True(property.Images.ElementAt(2).IsPrimary);
    }

    [Fact]
    public void RemoveImage_ExistingImage_RemovesFromCollection()
    {
        var property = new RentalProperty(
            "Test", "Desc", _address, _price, _landlordId, null, 2, 1, 1000,
            2400m, 4800m);
        property.AddImage("https://img.jpg", "file1", 0, true);
        var imageId = property.Images.First().Id;

        property.RemoveImage(imageId);

        Assert.Empty(property.Images);
    }

    [Fact]
    public void RemoveImage_NonExistentImage_DoesNotThrow()
    {
        var property = new RentalProperty(
            "Test", "Desc", _address, _price, _landlordId, null, 2, 1, 1000,
            2400m, 4800m);

        property.RemoveImage(Guid.NewGuid());
        Assert.Empty(property.Images);
    }

    [Fact]
    public void GetListingSummary_RentalProperty_ReturnsFormattedString()
    {
        var property = new RentalProperty(
            "Downtown Loft", "Modern space", _address, _price, _landlordId, null, 1, 1, 800,
            2200m, 4400m);

        var summary = property.GetListingSummary();

        Assert.Contains("Downtown Loft", summary);
        Assert.Contains("Rental", summary);
        Assert.Contains("2,200.00", summary);
    }

    [Fact]
    public void GetListingSummary_SalesProperty_ReturnsFormattedString()
    {
        var property = new SalesProperty(
            "Luxury Condo", "High-end", _address, _price, _landlordId, null, 2, 2, 1200,
            750000m);

        var summary = property.GetListingSummary();

        Assert.Contains("Luxury Condo", summary);
        Assert.Contains("Sale", summary);
        Assert.Contains("750,000.00", summary);
    }
}