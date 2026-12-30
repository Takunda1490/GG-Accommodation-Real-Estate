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

public class PropertyServiceTests
{
    private readonly Mock<IPropertyRepository> _propertyRepositoryMock;
    private readonly Mock<IListingAccessRepository> _listingAccessRepositoryMock;
    private readonly IMapper _mapper;
    private readonly PropertyService _propertyService;
    private readonly Guid _landlordId;

    public PropertyServiceTests()
    {
        _propertyRepositoryMock = new Mock<IPropertyRepository>();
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
        _propertyService = new PropertyService(
            _propertyRepositoryMock.Object,
            _mapper,
            Mock.Of<IUserRepository>(),
            Mock.Of<GG.Accommodation.Application.Interfaces.IEmailService>(),
            Mock.Of<IImageService>(),
            Mock.Of<IListingAccessRepository>(),
            Mock.Of<IAuditService>(),
            Mock.Of<ICurrentUser>()
        );
        _landlordId = Guid.NewGuid();
    }

    [Fact]
    public async Task GetPropertiesAsync_FiltersByAllCriteria_ReturnsMatchingProperties()
    {
        // Arrange
        var properties = new List<Property>
        {
            new RentalProperty(
                title: "Seattle Rental",
                description: "A rental in Seattle",
                address: new Address("100 Main St", "Seattle", "WA", "98101"),
                price: new Money(450000m, "USD"),
                landlordId: _landlordId,
                agentId: null,
                bedrooms: 2,
                bathrooms: 1,
                squareFeet: 900,
                monthlyRent: 2200m,
                securityDeposit: 4400m
            ),
            new SalesProperty(
                title: "Portland Sale",
                description: "A sale in Portland",
                address: new Address("200 Oak Ave", "Portland", "OR", "97201"),
                price: new Money(650000m, "USD"),
                landlordId: _landlordId,
                agentId: null,
                bedrooms: 3,
                bathrooms: 2,
                squareFeet: 1500,
                listPrice: 675000m
            ),
        };
        var filter = new PropertyFilterDto(
            ListingType.Rental,
            "Available",
            _landlordId,
            null,
            null,
            null,
            null,
            "Seattle",
            null
        );
        _propertyRepositoryMock.Setup(r => r.GetAllAsync()).ReturnsAsync(properties);

        // Act
        var result = await _propertyService.GetPropertiesAsync(filter);

        // Assert
        Assert.All(
            result,
            p =>
            {
                Assert.Equal(ListingType.Rental, p.ListingType);
                Assert.Equal("Available", p.Status);
                Assert.Equal(_landlordId, p.LandlordId);
                Assert.Contains("Seattle", p.Address.City, StringComparison.OrdinalIgnoreCase);
            }
        );
    }
}
