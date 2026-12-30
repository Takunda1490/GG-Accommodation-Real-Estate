using System.Linq;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.ValueObjects;
using GG.Accommodation.Infrastructure.Data;
using GG.Accommodation.Infrastructure.Repositories;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace GG.Accommodation.Tests.Integration.Repositories;

public class PropertyRepositoryTests : IClassFixture<DatabaseFixture>
{
    private readonly DatabaseFixture _fixture;

    public PropertyRepositoryTests(DatabaseFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task AddAsync_PersistsRentalProperty()
    {
        using var scope = _fixture.Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var repo = new PropertyRepository(context);

        var property = new RentalProperty(
            title: "Test Rental",
            description: "A test property",
            address: new Address("100 Test St", "Test City", "TS", "12345"),
            price: new Money(400000m, "USD"),
            landlordId: Guid.NewGuid(),
            agentId: null,
            bedrooms: 2,
            bathrooms: 1,
            squareFeet: 1000,
            monthlyRent: 2000m,
            securityDeposit: 4000m
        );

        await repo.AddAsync(property);

        var saved = await context
            .Properties.OfType<RentalProperty>()
            .FirstOrDefaultAsync(p => p.Id == property.Id);

        Assert.NotNull(saved);
        Assert.Equal("Test Rental", saved!.Title);
        Assert.Equal(ListingType.Rental, saved.ListingType);
        Assert.Equal(PropertyStatus.Available, saved.Status);
        Assert.Equal(2000m, saved.MonthlyRent);
        Assert.Equal(4000m, saved.SecurityDeposit);
    }

    [Fact]
    public async Task AddAsync_PersistsSalesProperty()
    {
        using var scope = _fixture.Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var repo = new PropertyRepository(context);

        var property = new SalesProperty(
            title: "Test Sale",
            description: "A test sale property",
            address: new Address("200 Sale Ave", "Sale City", "SC", "67890"),
            price: new Money(750000m, "USD"),
            landlordId: Guid.NewGuid(),
            agentId: Guid.NewGuid(),
            bedrooms: 3,
            bathrooms: 2,
            squareFeet: 2000,
            listPrice: 775000m
        );

        await repo.AddAsync(property);

        var saved = await context
            .Properties.OfType<SalesProperty>()
            .FirstOrDefaultAsync(p => p.Id == property.Id);

        Assert.NotNull(saved);
        Assert.Equal("Test Sale", saved!.Title);
        Assert.Equal(ListingType.Sale, saved.ListingType);
        Assert.Equal(775000m, saved.ListPrice);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsPropertyWithImages()
    {
        using var scope = _fixture.Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var repo = new PropertyRepository(context);

        var property = new RentalProperty(
            title: "With Images",
            description: "Has images",
            address: new Address("300 Img Ln", "Img City", "IC", "11111"),
            price: new Money(500000m, "USD"),
            landlordId: Guid.NewGuid(),
            agentId: null,
            bedrooms: 2,
            bathrooms: 1,
            squareFeet: 1200,
            monthlyRent: 2500m,
            securityDeposit: 5000m
        );
        property.AddImage("https://img1.jpg", "file1", 0, true);
        property.AddImage("https://img2.jpg", "file2", 1, false);

        await repo.AddAsync(property);

        var result = await repo.GetByIdAsync(property.Id);

        Assert.NotNull(result);
        Assert.Equal(2, result!.Images.Count);
        Assert.Contains(result.Images, i => i.IsPrimary);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllProperties()
    {
        using var scope = _fixture.Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var repo = new PropertyRepository(context);

        var props = new Property[]
        {
            new RentalProperty(
                "R1",
                "D1",
                new Address("1", "C", "S", "Z"),
                new Money(100m, "USD"),
                Guid.NewGuid(),
                null,
                1,
                1,
                100,
                1m,
                2m
            ),
            new RentalProperty(
                "R2",
                "D2",
                new Address("2", "C", "S", "Z"),
                new Money(200m, "USD"),
                Guid.NewGuid(),
                null,
                2,
                1,
                200,
                2m,
                4m
            ),
            new SalesProperty(
                "S1",
                "D3",
                new Address("3", "C", "S", "Z"),
                new Money(300m, "USD"),
                Guid.NewGuid(),
                null,
                3,
                2,
                300,
                300m
            ),
        };

        foreach (var p in props)
            await repo.AddAsync(p);

        var result = await repo.GetAllAsync();

        Assert.Equal(3, result.Count());
    }

    [Fact]
    public async Task GetByListingTypeAsync_Rental_ReturnsOnlyRentals()
    {
        using var scope = _fixture.Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var repo = new PropertyRepository(context);

        var props = new Property[]
        {
            new RentalProperty(
                "R1",
                "D1",
                new Address("1", "C", "S", "Z"),
                new Money(100m, "USD"),
                Guid.NewGuid(),
                null,
                1,
                1,
                100,
                1m,
                2m
            ),
            new RentalProperty(
                "R2",
                "D2",
                new Address("2", "C", "S", "Z"),
                new Money(200m, "USD"),
                Guid.NewGuid(),
                null,
                2,
                1,
                200,
                2m,
                4m
            ),
            new SalesProperty(
                "S1",
                "D3",
                new Address("3", "C", "S", "Z"),
                new Money(300m, "USD"),
                Guid.NewGuid(),
                null,
                3,
                2,
                300,
                300m
            ),
        };

        foreach (var p in props)
            await repo.AddAsync(p);

        var result = await repo.GetByListingTypeAsync(ListingType.Rental);

        Assert.Equal(2, result.Count());
        Assert.All(result, p => Assert.Equal(ListingType.Rental, p.ListingType));
    }

    [Fact]
    public async Task GetByLandlordAsync_ReturnsOwnedProperties()
    {
        using var scope = _fixture.Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var repo = new PropertyRepository(context);

        var landlordId = Guid.NewGuid();
        var otherLandlordId = Guid.NewGuid();

        var props = new Property[]
        {
            new RentalProperty(
                "R1",
                "D1",
                new Address("1", "C", "S", "Z"),
                new Money(100m, "USD"),
                landlordId,
                null,
                1,
                1,
                100,
                1m,
                2m
            ),
            new RentalProperty(
                "R2",
                "D2",
                new Address("2", "C", "S", "Z"),
                new Money(200m, "USD"),
                landlordId,
                null,
                2,
                1,
                200,
                2m,
                4m
            ),
            new SalesProperty(
                "S1",
                "D3",
                new Address("3", "C", "S", "Z"),
                new Money(300m, "USD"),
                otherLandlordId,
                null,
                3,
                2,
                300,
                300m
            ),
        };

        foreach (var p in props)
            await repo.AddAsync(p);

        var result = await repo.GetByLandlordAsync(landlordId);

        Assert.Equal(2, result.Count());
        Assert.All(result, p => Assert.Equal(landlordId, p.LandlordId));
    }

    [Fact]
    public async Task GetByAgentAsync_ReturnsAssignedProperties()
    {
        using var scope = _fixture.Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var repo = new PropertyRepository(context);

        var agentId = Guid.NewGuid();
        var otherAgentId = Guid.NewGuid();

        var props = new Property[]
        {
            new RentalProperty(
                "R1",
                "D1",
                new Address("1", "C", "S", "Z"),
                new Money(100m, "USD"),
                Guid.NewGuid(),
                agentId,
                1,
                1,
                100,
                1m,
                2m
            ),
            new SalesProperty(
                "S1",
                "D2",
                new Address("2", "C", "S", "Z"),
                new Money(200m, "USD"),
                Guid.NewGuid(),
                agentId,
                2,
                1,
                200,
                200m
            ),
            new RentalProperty(
                "R3",
                "D3",
                new Address("3", "C", "S", "Z"),
                new Money(300m, "USD"),
                Guid.NewGuid(),
                otherAgentId,
                3,
                2,
                300,
                3m,
                6m
            ),
        };

        foreach (var p in props)
            await repo.AddAsync(p);

        var result = await repo.GetByAgentAsync(agentId);

        Assert.Equal(2, result.Count());
        Assert.All(result, p => Assert.Equal(agentId, p.AgentId));
    }

    [Fact]
    public async Task UpdateAsync_ModifiesProperty()
    {
        using var scope = _fixture.Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var repo = new PropertyRepository(context);

        var property = new RentalProperty(
            "Original",
            "Desc",
            new Address("1", "C", "S", "Z"),
            new Money(100m, "USD"),
            Guid.NewGuid(),
            null,
            1,
            1,
            100,
            1m,
            2m
        );

        await repo.AddAsync(property);

        property.UpdateDetails(
            "Updated",
            "New Desc",
            new Address("2", "C", "S", "Z"),
            new Money(200m, "USD"),
            2,
            2,
            200
        );
        await repo.UpdateAsync(property);

        var updated = await repo.GetByIdAsync(property.Id);
        Assert.Equal("Updated", updated!.Title);
        Assert.Equal("New Desc", updated.Description);
        Assert.Equal(200m, updated.Price.Amount);
        Assert.Equal(2, updated.Bedrooms);
    }

    [Fact]
    public async Task DeleteAsync_SoftDeletesProperty()
    {
        using var scope = _fixture.Factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var repo = new PropertyRepository(context);

        var property = new RentalProperty(
            "To Delete",
            "Desc",
            new Address("1", "C", "S", "Z"),
            new Money(100m, "USD"),
            Guid.NewGuid(),
            null,
            1,
            1,
            100,
            1m,
            2m
        );

        await repo.AddAsync(property);

        await repo.DeleteAsync(property.Id);

        var deleted = await repo.GetByIdAsync(property.Id);
        Assert.Null(deleted); // Soft deleted - not returned by query filter
    }
}

// Shared fixture for integration tests
public class DatabaseFixture : IDisposable
{
    public WebApplicationFactory<Program> Factory { get; }

    public DatabaseFixture()
    {
        Factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.ConfigureServices(services =>
            {
                // Remove the pooled DbContext and its options so we can
                // substitute a simple InMemory context.
                var toRemove = services
                    .Where(d =>
                        d.ServiceType == typeof(AppDbContext)
                        || d.ServiceType == typeof(DbContextOptions<AppDbContext>)
                    )
                    .ToList();
                foreach (var d in toRemove)
                    services.Remove(d);

                services.AddDbContext<AppDbContext>(options =>
                    options.UseInMemoryDatabase("TestDb_" + Guid.NewGuid())
                );
            });
        });
    }

    public void Dispose()
    {
        Factory.Dispose();
    }
}
