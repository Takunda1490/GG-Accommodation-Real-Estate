using GG.Accommodation.API.Controllers;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Application.Services;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Domain.ValueObjects;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Moq;
using System.Security.Claims;
using Xunit;

namespace GG.Accommodation.Tests.Unit.API.Controllers;

public class PropertiesControllerTests
{
    private readonly Mock<IPropertyService> _propertyServiceMock;
    private readonly Mock<IImageService> _imageServiceMock;
    private readonly Mock<IListingAccessService> _listingAccessServiceMock;
    private readonly PropertiesController _controller;

    public PropertiesControllerTests()
    {
        _propertyServiceMock = new Mock<IPropertyService>();
        _imageServiceMock = new Mock<IImageService>();
        _listingAccessServiceMock = new Mock<IListingAccessService>();
        _controller = new PropertiesController(_propertyServiceMock.Object, _imageServiceMock.Object, _listingAccessServiceMock.Object);

        // Set up a fake authenticated user so GetUserId() doesn't throw
        var user = new ClaimsPrincipal(new ClaimsIdentity(new[]
        {
            new Claim(ClaimTypes.NameIdentifier, Guid.NewGuid().ToString()),
            new Claim(ClaimTypes.Role, "Admin"),
            new Claim("app_role", "Admin"),
        }, "Test"));

        _controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext { User = user }
        };
    }

    [Fact]
    public async Task GetMyProperties_ReturnsProperties()
    {
        // Arrange
        var properties = new List<PropertyDto>
        {
            new PropertyDto(
                Guid.NewGuid(),
                "Test Property",
                "A nice property",
                new AddressDto("123 Main St", "Seattle", "WA", "98101"),
                new MoneyDto(2400m, "USD"),
                ListingType.Rental,
                "Available",
                2,
                1,
                850,
                Guid.NewGuid(),
                Guid.NewGuid(),
                [],
                false,
                0m
            )
        };

        _propertyServiceMock.Setup(s => s.GetMyPropertiesAsync(It.IsAny<Guid>(), It.IsAny<string>()))
            .ReturnsAsync(properties);

        // Act
        var result = await _controller.GetMyProperties();

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var returned = Assert.IsType<List<PropertyDto>>(okResult.Value);
        Assert.Single(returned);
        Assert.Equal("Test Property", returned[0].Title);
    }
}