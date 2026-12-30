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

public class PropertyService_CreateRentalPropertyAsync_Tests
{
    private readonly Mock<IPropertyRepository> _repoMock;
    private readonly Mock<IListingAccessRepository> _listingAccessRepositoryMock;
    private readonly IMapper _mapper;
    private readonly PropertyService _service;

    public PropertyService_CreateRentalPropertyAsync_Tests()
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
    }

    [Fact]
    public async Task CreateRentalPropertyAsync_LandlordRole_ReturnsPropertyId()
    {
        var userId = Guid.NewGuid();
        var dto = new CreateRentalPropertyDto(
            Title: "Test Rental",
            Description: "A nice place",
            Address: new AddressDto("123 Main St", "Seattle", "WA", "98101"),
            Price: new MoneyDto(500000m, "USD"),
            LandlordId: userId,
            AgentId: null,
            Bedrooms: 3,
            Bathrooms: 2,
            SquareFeet: 1500,
            MonthlyRent: 2400m,
            SecurityDeposit: 4800m
        );

        RentalProperty? capturedProperty = null;
        _repoMock
            .Setup(r => r.AddAsync(It.IsAny<Property>()))
            .Callback<Property>(p => capturedProperty = (RentalProperty)p)
            .Returns(Task.CompletedTask);

        var result = await _service.CreateRentalPropertyAsync(dto, userId, "Landlord");

        Assert.NotEqual(Guid.Empty, result);
        Assert.NotNull(capturedProperty);
        Assert.Equal(dto.Title, capturedProperty.Title);
        Assert.Equal(dto.LandlordId, capturedProperty.LandlordId);
        Assert.Equal(ListingType.Rental, capturedProperty.ListingType);
        Assert.Equal(PropertyStatus.Available, capturedProperty.Status);
        _repoMock.Verify(r => r.AddAsync(It.IsAny<Property>()), Times.Once);
    }

    [Fact]
    public async Task CreateRentalPropertyAsync_AgentRole_ReturnsPropertyId()
    {
        var userId = Guid.NewGuid();
        var landlordId = Guid.NewGuid();
        var dto = new CreateRentalPropertyDto(
            Title: "Agent Property",
            Description: "Managed by agent",
            Address: new AddressDto("456 Oak Ave", "Portland", "OR", "97201"),
            Price: new MoneyDto(300000m, "USD"),
            LandlordId: landlordId,
            AgentId: userId,
            Bedrooms: 2,
            Bathrooms: 1,
            SquareFeet: 1000,
            MonthlyRent: 1800m,
            SecurityDeposit: 3600m
        );

        RentalProperty? capturedProperty = null;
        _repoMock
            .Setup(r => r.AddAsync(It.IsAny<Property>()))
            .Callback<Property>(p => capturedProperty = (RentalProperty)p)
            .Returns(Task.CompletedTask);

        var result = await _service.CreateRentalPropertyAsync(dto, userId, "Agent");

        Assert.NotEqual(Guid.Empty, result);
        Assert.Equal(userId, capturedProperty!.AgentId);
        _repoMock.Verify(r => r.AddAsync(It.IsAny<Property>()), Times.Once);
    }

    [Fact]
    public async Task CreateRentalPropertyAsync_AdminRole_ReturnsPropertyId()
    {
        var userId = Guid.NewGuid();
        var dto = new CreateRentalPropertyDto(
            Title: "Admin Property",
            Description: "Created by admin",
            Address: new AddressDto("789 Pine St", "Denver", "CO", "80201"),
            Price: new MoneyDto(750000m, "USD"),
            LandlordId: Guid.NewGuid(),
            AgentId: null,
            Bedrooms: 4,
            Bathrooms: 3,
            SquareFeet: 2500,
            MonthlyRent: 3500m,
            SecurityDeposit: 7000m
        );

        _repoMock.Setup(r => r.AddAsync(It.IsAny<RentalProperty>())).Returns(Task.CompletedTask);

        var result = await _service.CreateRentalPropertyAsync(dto, userId, "Admin");

        Assert.NotEqual(Guid.Empty, result);
    }

    [Fact]
    public async Task CreateRentalPropertyAsync_TenantRole_ThrowsUnauthorized()
    {
        var userId = Guid.NewGuid();
        var dto = new CreateRentalPropertyDto(
            Title: "Unauthorized",
            Description: "Should fail",
            Address: new AddressDto("111 Elm St", "Boston", "MA", "02101"),
            Price: new MoneyDto(200000m, "USD"),
            LandlordId: userId,
            AgentId: null,
            Bedrooms: 1,
            Bathrooms: 1,
            SquareFeet: 600,
            MonthlyRent: 1200m,
            SecurityDeposit: 2400m
        );

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.CreateRentalPropertyAsync(dto, userId, "Tenant")
        );
    }

    [Fact]
    public async Task CreateRentalPropertyAsync_InvalidRole_ThrowsUnauthorized()
    {
        var userId = Guid.NewGuid();
        var dto = new CreateRentalPropertyDto(
            Title: "Invalid Role",
            Description: "Should fail",
            Address: new AddressDto("222 Maple Dr", "Austin", "TX", "78701"),
            Price: new MoneyDto(400000m, "USD"),
            LandlordId: userId,
            AgentId: null,
            Bedrooms: 3,
            Bathrooms: 2,
            SquareFeet: 1800,
            MonthlyRent: 2000m,
            SecurityDeposit: 4000m
        );

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.CreateRentalPropertyAsync(dto, userId, "InvalidRole")
        );
    }
}
