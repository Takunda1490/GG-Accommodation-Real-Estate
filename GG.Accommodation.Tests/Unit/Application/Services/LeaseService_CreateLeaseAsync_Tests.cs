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

public class LeaseService_CreateLeaseAsync_Tests
{
    private readonly Mock<ILeaseRepository> _leaseRepoMock;
    private readonly Mock<IPropertyRepository> _propertyRepoMock;
    private readonly IMapper _mapper;
    private readonly LeaseService _service;

    public LeaseService_CreateLeaseAsync_Tests()
    {
        _leaseRepoMock = new Mock<ILeaseRepository>();
        _propertyRepoMock = new Mock<IPropertyRepository>();
        var config = new MapperConfiguration(cfg =>
        {
            cfg.CreateMap<Lease, LeaseDto>();
            cfg.CreateMap<Money, MoneyDto>().ReverseMap();
        });
        _mapper = config.CreateMapper();
        _service = new LeaseService(
            _leaseRepoMock.Object,
            _propertyRepoMock.Object,
            _mapper,
            Mock.Of<IAuditService>(),
            Mock.Of<ICurrentUser>()
        );
    }

    [Fact]
    public async Task CreateLeaseAsync_LandlordOwnsProperty_ReturnsLeaseId()
    {
        var landlordId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var propertyId = Guid.NewGuid();
        var agentId = Guid.NewGuid();

        var property = new RentalProperty(
            title: "Test Property",
            description: "A rental",
            address: new Address("123 Main St", "Seattle", "WA", "98101"),
            price: new Money(500000m, "USD"),
            landlordId: landlordId,
            agentId: agentId,
            bedrooms: 2,
            bathrooms: 1,
            squareFeet: 1000,
            monthlyRent: 2400m,
            securityDeposit: 4800m
        );

        var dto = new CreateLeaseDto(
            PropertyId: propertyId,
            TenantId: tenantId,
            LandlordId: landlordId,
            AgentId: agentId,
            StartDate: DateTime.UtcNow.AddDays(1),
            EndDate: DateTime.UtcNow.AddYears(1),
            MonthlyRent: new MoneyDto(2400m, "USD"),
            SecurityDeposit: new MoneyDto(4800m, "USD")
        );

        _propertyRepoMock.Setup(r => r.GetByIdAsync(propertyId)).ReturnsAsync(property);

        Lease? capturedLease = null;
        _leaseRepoMock
            .Setup(r => r.AddAsync(It.IsAny<Lease>()))
            .Callback<Lease>(l => capturedLease = l)
            .Returns(Task.CompletedTask);

        var result = await _service.CreateLeaseAsync(dto, landlordId, "Landlord");

        Assert.NotEqual(Guid.Empty, result);
        Assert.NotNull(capturedLease);
        Assert.Equal(propertyId, capturedLease!.PropertyId);
        Assert.Equal(tenantId, capturedLease.TenantId);
        Assert.Equal(landlordId, capturedLease.LandlordId);
        Assert.Equal("active", capturedLease.Status);
        _leaseRepoMock.Verify(r => r.AddAsync(It.IsAny<Lease>()), Times.Once);
    }

    [Fact]
    public async Task CreateLeaseAsync_AgentAssignedToProperty_ReturnsLeaseId()
    {
        var landlordId = Guid.NewGuid();
        var agentId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var propertyId = Guid.NewGuid();

        var property = new RentalProperty(
            title: "Agent Property",
            description: "Managed by agent",
            address: new Address("456 Oak Ave", "Portland", "OR", "97201"),
            price: new Money(400000m, "USD"),
            landlordId: landlordId,
            agentId: agentId,
            bedrooms: 3,
            bathrooms: 2,
            squareFeet: 1500,
            monthlyRent: 2200m,
            securityDeposit: 4400m
        );

        var dto = new CreateLeaseDto(
            PropertyId: propertyId,
            TenantId: tenantId,
            LandlordId: landlordId,
            AgentId: agentId,
            StartDate: DateTime.UtcNow.AddDays(1),
            EndDate: DateTime.UtcNow.AddYears(1),
            MonthlyRent: new MoneyDto(2200m, "USD"),
            SecurityDeposit: new MoneyDto(4400m, "USD")
        );

        _propertyRepoMock.Setup(r => r.GetByIdAsync(propertyId)).ReturnsAsync(property);

        _leaseRepoMock.Setup(r => r.AddAsync(It.IsAny<Lease>())).Returns(Task.CompletedTask);

        var result = await _service.CreateLeaseAsync(dto, agentId, "Agent");

        Assert.NotEqual(Guid.Empty, result);
    }

    [Fact]
    public async Task CreateLeaseAsync_AdminCanCreateForAnyProperty_ReturnsLeaseId()
    {
        var adminId = Guid.NewGuid();
        var landlordId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var propertyId = Guid.NewGuid();

        var property = new RentalProperty(
            title: "Admin Property",
            description: "Any property",
            address: new Address("789 Pine St", "Denver", "CO", "80201"),
            price: new Money(600000m, "USD"),
            landlordId: landlordId,
            agentId: null,
            bedrooms: 2,
            bathrooms: 1,
            squareFeet: 1200,
            monthlyRent: 2800m,
            securityDeposit: 5600m
        );

        var dto = new CreateLeaseDto(
            PropertyId: propertyId,
            TenantId: tenantId,
            LandlordId: landlordId,
            AgentId: null,
            StartDate: DateTime.UtcNow.AddDays(1),
            EndDate: DateTime.UtcNow.AddYears(1),
            MonthlyRent: new MoneyDto(2800m, "USD"),
            SecurityDeposit: new MoneyDto(5600m, "USD")
        );

        _propertyRepoMock.Setup(r => r.GetByIdAsync(propertyId)).ReturnsAsync(property);

        _leaseRepoMock.Setup(r => r.AddAsync(It.IsAny<Lease>())).Returns(Task.CompletedTask);

        var result = await _service.CreateLeaseAsync(dto, adminId, "Admin");

        Assert.NotEqual(Guid.Empty, result);
    }

    [Fact]
    public async Task CreateLeaseAsync_TenantRole_ThrowsUnauthorized()
    {
        var tenantId = Guid.NewGuid();
        var landlordId = Guid.NewGuid();
        var propertyId = Guid.NewGuid();

        var property = new RentalProperty(
            title: "Test",
            description: "Test",
            address: new Address("111 Elm St", "Boston", "MA", "02101"),
            price: new Money(300000m, "USD"),
            landlordId: landlordId,
            agentId: null,
            bedrooms: 1,
            bathrooms: 1,
            squareFeet: 700,
            monthlyRent: 1500m,
            securityDeposit: 3000m
        );

        var dto = new CreateLeaseDto(
            PropertyId: propertyId,
            TenantId: tenantId,
            LandlordId: landlordId,
            AgentId: null,
            StartDate: DateTime.UtcNow.AddDays(1),
            EndDate: DateTime.UtcNow.AddYears(1),
            MonthlyRent: new MoneyDto(1500m, "USD"),
            SecurityDeposit: new MoneyDto(3000m, "USD")
        );

        _propertyRepoMock.Setup(r => r.GetByIdAsync(propertyId)).ReturnsAsync(property);

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.CreateLeaseAsync(dto, tenantId, "Tenant")
        );
    }

    [Fact]
    public async Task CreateLeaseAsync_LandlordNotOwner_ThrowsUnauthorized()
    {
        var landlordId = Guid.NewGuid();
        var otherLandlordId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var propertyId = Guid.NewGuid();

        var property = new RentalProperty(
            title: "Not Owned",
            description: "Owned by someone else",
            address: new Address("222 Maple Dr", "Austin", "TX", "78701"),
            price: new Money(350000m, "USD"),
            landlordId: otherLandlordId,
            agentId: null,
            bedrooms: 2,
            bathrooms: 1,
            squareFeet: 1000,
            monthlyRent: 1800m,
            securityDeposit: 3600m
        );

        var dto = new CreateLeaseDto(
            PropertyId: propertyId,
            TenantId: tenantId,
            LandlordId: landlordId,
            AgentId: null,
            StartDate: DateTime.UtcNow.AddDays(1),
            EndDate: DateTime.UtcNow.AddYears(1),
            MonthlyRent: new MoneyDto(1800m, "USD"),
            SecurityDeposit: new MoneyDto(3600m, "USD")
        );

        _propertyRepoMock.Setup(r => r.GetByIdAsync(propertyId)).ReturnsAsync(property);

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.CreateLeaseAsync(dto, landlordId, "Landlord")
        );
    }

    [Fact]
    public async Task CreateLeaseAsync_PropertyNotFound_ThrowsKeyNotFound()
    {
        var landlordId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var propertyId = Guid.NewGuid();

        var dto = new CreateLeaseDto(
            PropertyId: propertyId,
            TenantId: tenantId,
            LandlordId: landlordId,
            AgentId: null,
            StartDate: DateTime.UtcNow.AddDays(1),
            EndDate: DateTime.UtcNow.AddYears(1),
            MonthlyRent: new MoneyDto(2000m, "USD"),
            SecurityDeposit: new MoneyDto(4000m, "USD")
        );

        _propertyRepoMock.Setup(r => r.GetByIdAsync(propertyId)).ReturnsAsync((Property?)null);

        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            _service.CreateLeaseAsync(dto, landlordId, "Landlord")
        );
    }
}
