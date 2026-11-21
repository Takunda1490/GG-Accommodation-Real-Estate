using FluentValidation.TestHelper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Validators;
using Xunit;

namespace GG.Accommodation.Tests.Unit.Application.Validators;

public class CreateRentalPropertyDtoValidatorTests
{
    private readonly CreateRentalPropertyDtoValidator _validator;

    public CreateRentalPropertyDtoValidatorTests()
    {
        _validator = new CreateRentalPropertyDtoValidator();
    }

    [Fact]
    public void Validate_ValidDto_PassesValidation()
    {
        var dto = new CreateRentalPropertyDto(
            Title: "Valid Property",
            Description: "A valid description",
            Address: new AddressDto("123 Main St", "Seattle", "WA", "98101"),
            Price: new MoneyDto(500000m, "USD"),
            LandlordId: Guid.NewGuid(),
            AgentId: null,
            Bedrooms: 2,
            Bathrooms: 1,
            SquareFeet: 1000,
            MonthlyRent: 2400m,
            SecurityDeposit: 4800m
        );

        var result = _validator.TestValidate(dto);

        result.ShouldNotHaveAnyValidationErrors();
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(null)]
    public void Validate_TitleRequired_FailsWhenEmpty(string? title)
    {
        var dto = ValidDto() with { Title = title! };

        var result = _validator.TestValidate(dto);

        result.ShouldHaveValidationErrorFor(x => x.Title);
    }

    [Fact]
    public void Validate_TitleMaxLength_FailsWhenTooLong()
    {
        var dto = ValidDto() with { Title = new string('a', 201) };

        var result = _validator.TestValidate(dto);

        result.ShouldHaveValidationErrorFor(x => x.Title);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(null)]
    public void Validate_AddressStreetRequired_FailsWhenEmpty(string? street)
    {
        var dto = ValidDto() with 
        { 
            Address = new AddressDto(street!, "Seattle", "WA", "98101") 
        };

        var result = _validator.TestValidate(dto);

        result.ShouldHaveValidationErrorFor(x => x.Address.Street);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(null)]
    public void Validate_AddressCityRequired_FailsWhenEmpty(string? city)
    {
        var dto = ValidDto() with 
        { 
            Address = new AddressDto("123 Main St", city!, "WA", "98101") 
        };

        var result = _validator.TestValidate(dto);

        result.ShouldHaveValidationErrorFor(x => x.Address.City);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(null)]
    public void Validate_AddressStateRequired_FailsWhenEmpty(string? state)
    {
        var dto = ValidDto() with 
        { 
            Address = new AddressDto("123 Main St", "Seattle", state!, "98101") 
        };

        var result = _validator.TestValidate(dto);

        result.ShouldHaveValidationErrorFor(x => x.Address.State);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(null)]
    public void Validate_AddressZipCodeRequired_FailsWhenEmpty(string? zipCode)
    {
        var dto = ValidDto() with 
        { 
            Address = new AddressDto("123 Main St", "Seattle", "WA", zipCode!) 
        };

        var result = _validator.TestValidate(dto);

        result.ShouldHaveValidationErrorFor(x => x.Address.ZipCode);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(0)]
    public void Validate_PriceAmountPositive_FailsWhenNotPositive(decimal price)
    {
        var dto = ValidDto() with { Price = new MoneyDto(price, "USD") };

        var result = _validator.TestValidate(dto);

        result.ShouldHaveValidationErrorFor(x => x.Price.Amount);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(0)]
    public void Validate_MonthlyRentPositive_FailsWhenNotPositive(decimal rent)
    {
        var dto = ValidDto() with { MonthlyRent = rent };

        var result = _validator.TestValidate(dto);

        result.ShouldHaveValidationErrorFor(x => x.MonthlyRent);
    }

    [Fact]
    public void Validate_SecurityDepositNegative_Fails()
    {
        var dto = ValidDto() with { SecurityDeposit = -100m };

        var result = _validator.TestValidate(dto);

        result.ShouldHaveValidationErrorFor(x => x.SecurityDeposit);
    }

    [Fact]
    public void Validate_SecurityDepositZero_Passes()
    {
        var dto = ValidDto() with { SecurityDeposit = 0m };

        var result = _validator.TestValidate(dto);

        result.ShouldNotHaveValidationErrorFor(x => x.SecurityDeposit);
    }

    private static CreateRentalPropertyDto ValidDto() => new(
        Title: "Valid Property",
        Description: "Description",
        Address: new AddressDto("123 Main St", "Seattle", "WA", "98101"),
        Price: new MoneyDto(500000m, "USD"),
        LandlordId: Guid.NewGuid(),
        AgentId: null,
        Bedrooms: 2,
        Bathrooms: 1,
        SquareFeet: 1000,
        MonthlyRent: 2400m,
        SecurityDeposit: 4800m
    );
}