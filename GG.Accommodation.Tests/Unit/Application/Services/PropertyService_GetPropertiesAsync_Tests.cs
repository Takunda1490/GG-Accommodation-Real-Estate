using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Application.Services;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Domain.ValueObjects;
using Moq;
using Xunit;

namespace GG.Accommodation.Tests.Unit.Application.Services;

public class PropertyService_GetPropertiesAsync_Tests
{
    private readonly Mock<IPropertyRepository> _repoMock;
    private readonly Mock<IListingAccessRepository> _listingAccessRepositoryMock;
    private readonly IMapper _mapper;
    private readonly PropertyService _service;
    private readonly List<Property> _testProperties;

    public PropertyService_GetPropertiesAsync_Tests()
    {
        _repoMock = new Mock<IPropertyRepository>();
        _listingAccessRepositoryMock = new Mock<IListingAccessRepository>();
        var config = new MapperConfiguration(cfg =>
        {
            cfg.CreateMap<Address, AddressDto>().ReverseMap();
            cfg.CreateMap<Money, MoneyDto>().ReverseMap();
            cfg.CreateMap<Property, PropertyDto>();
            cfg.CreateMap<RentalProperty, PropertyDto>();
            cfg.CreateMap<SalesProperty, PropertyDto>();
        });
        _mapper = config.CreateMapper();
        _service = new PropertyService(
            _repoMock.Object,
            _mapper,
            Mock.Of<IUserRepository>(),
            Mock.Of<GG.Accommodation.Application.Interfaces.IEmailService>(),
            Mock.Of<IImageService>(), // pos 5
            Mock.Of<IListingAccessRepository>(), // pos 6
            Mock.Of<IAuditService>(), // pos 7
            Mock.Of<ICurrentUser>()
        );
        var landlordId = Guid.NewGuid();
        var agentId = Guid.NewGuid();

        _testProperties = new List<Property>
        {
            new RentalProperty(
                title: "Downtown Apartment",
                description: "Modern downtown unit",
                address: new Address("100 Main St", "Seattle", "WA", "98101"),
                price: new Money(450000m, "USD"),
                landlordId: landlordId,
                agentId: agentId,
                bedrooms: 2,
                bathrooms: 1,
                squareFeet: 900,
                monthlyRent: 2200m,
                securityDeposit: 4400m
            ),
            new RentalProperty(
                title: "Suburban House",
                description: "Family home with yard",
                address: new Address("200 Oak Ave", "Bellevue", "WA", "98004"),
                price: new Money(650000m, "USD"),
                landlordId: landlordId,
                agentId: null,
                bedrooms: 4,
                bathrooms: 2,
                squareFeet: 2200,
                monthlyRent: 3200m,
                securityDeposit: 6400m
            ),
            new SalesProperty(
                title: "Luxury Condo",
                description: "High-end condo with views",
                address: new Address("300 Pine St", "Seattle", "WA", "98101"),
                price: new Money(850000m, "USD"),
                landlordId: Guid.NewGuid(),
                agentId: agentId,
                bedrooms: 3,
                bathrooms: 2,
                squareFeet: 1500,
                listPrice: 875000m
            ),
            new RentalProperty(
                title: "Portland Loft",
                description: "Industrial loft space",
                address: new Address("400 Elm St", "Portland", "OR", "97201"),
                price: new Money(350000m, "USD"),
                landlordId: landlordId,
                agentId: null,
                bedrooms: 1,
                bathrooms: 1,
                squareFeet: 800,
                monthlyRent: 1800m,
                securityDeposit: 3600m
            ),
        };

        _testProperties[0].ChangeStatus(PropertyStatus.Available);
        _testProperties[1].ChangeStatus(PropertyStatus.Rented);
        _testProperties[2].ChangeStatus(PropertyStatus.Available);
        _testProperties[3].ChangeStatus(PropertyStatus.Pending);
    }

    [Fact]
    public async Task GetPropertiesAsync_NoFilter_ReturnsAllProperties()
    {
        _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(_testProperties);

        var result = await _service.GetPropertiesAsync(
            new PropertyFilterDto(null, null, null, null, null, null, null, null, null)
        );

        Assert.Equal(4, result.Count());
    }

    [Fact]
    public async Task GetPropertiesAsync_FilterByListingType_Rental_ReturnsOnlyRentals()
    {
        _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(_testProperties);

        var result = await _service.GetPropertiesAsync(
            new PropertyFilterDto(
                ListingType.Rental,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null
            )
        );

        var properties = result.ToList();
        Assert.Equal(3, properties.Count);
        Assert.All(properties, p => Assert.Equal(ListingType.Rental, p.ListingType));
    }

    [Fact]
    public async Task GetPropertiesAsync_FilterByListingType_Sales_ReturnsOnlySales()
    {
        _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(_testProperties);

        var result = await _service.GetPropertiesAsync(
            new PropertyFilterDto(ListingType.Sale, null, null, null, null, null, null, null, null)
        );

        var properties = result.ToList();
        Assert.Single(properties);
        Assert.Equal(ListingType.Sale, properties[0].ListingType);
    }

    [Fact]
    public async Task GetPropertiesAsync_FilterByStatus_Available_ReturnsAvailableOnly()
    {
        _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(_testProperties);

        var result = await _service.GetPropertiesAsync(
            new PropertyFilterDto(null, "Available", null, null, null, null, null, null, null)
        );

        var properties = result.ToList();
        Assert.Equal(2, properties.Count);
        Assert.All(properties, p => Assert.Equal("Available", p.Status));
    }

    [Fact]
    public async Task GetPropertiesAsync_FilterByLocation_Seattle_ReturnsSeattleProperties()
    {
        _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(_testProperties);

        var result = await _service.GetPropertiesAsync(
            new PropertyFilterDto(null, null, null, null, null, null, null, "Seattle", null)
        );

        var properties = result.ToList();
        Assert.Equal(2, properties.Count);
        Assert.All(properties, p => Assert.Contains("Seattle", p.Address.City));
    }

    [Fact]
    public async Task GetPropertiesAsync_FilterByLocation_CaseInsensitive()
    {
        _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(_testProperties);

        var result = await _service.GetPropertiesAsync(
            new PropertyFilterDto(null, null, null, null, null, null, null, "seattle", null)
        );

        var properties = result.ToList();
        Assert.Equal(2, properties.Count);
    }

    [Fact]
    public async Task GetPropertiesAsync_FilterBySearch_TitleMatch_ReturnsMatching()
    {
        _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(_testProperties);

        var result = await _service.GetPropertiesAsync(
            new PropertyFilterDto(null, null, null, null, null, null, null, null, "Apartment")
        );

        var properties = result.ToList();
        Assert.Single(properties);
        Assert.Contains("Apartment", properties[0].Title);
    }

    [Fact]
    public async Task GetPropertiesAsync_FilterBySearch_DescriptionMatch_ReturnsMatching()
    {
        _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(_testProperties);

        var result = await _service.GetPropertiesAsync(
            new PropertyFilterDto(null, null, null, null, null, null, null, null, "family")
        );

        var properties = result.ToList();
        Assert.Single(properties);
        Assert.Contains("family", properties[0].Description!, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task GetPropertiesAsync_FilterByLandlordId_ReturnsOwnedProperties()
    {
        var landlordId = _testProperties[0].LandlordId;
        _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(_testProperties);

        var result = await _service.GetPropertiesAsync(
            new PropertyFilterDto(null, null, landlordId, null, null, null, null, null, null)
        );

        var properties = result.ToList();
        Assert.Equal(3, properties.Count);
        Assert.All(properties, p => Assert.Equal(landlordId, p.LandlordId));
    }

    [Fact]
    public async Task GetPropertiesAsync_FilterByAgentId_ReturnsAssignedProperties()
    {
        var agentId = _testProperties[0].AgentId!.Value;
        _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(_testProperties);

        var result = await _service.GetPropertiesAsync(
            new PropertyFilterDto(null, null, null, agentId, null, null, null, null, null)
        );

        var properties = result.ToList();
        Assert.Equal(2, properties.Count);
        Assert.All(properties, p => Assert.Equal(agentId, p.AgentId));
    }

    [Fact]
    public async Task GetPropertiesAsync_MultipleFilters_CombinedCorrectly()
    {
        _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(_testProperties);

        var result = await _service.GetPropertiesAsync(
            new PropertyFilterDto(
                ListingType.Rental,
                "Available",
                null,
                null,
                null,
                null,
                null,
                "Seattle",
                null
            )
        );

        var properties = result.ToList();
        Assert.Single(properties);
        Assert.Equal("Downtown Apartment", properties[0].Title);
    }
}
