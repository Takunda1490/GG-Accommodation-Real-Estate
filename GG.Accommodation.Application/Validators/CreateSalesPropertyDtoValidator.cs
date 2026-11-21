using FluentValidation;
using GG.Accommodation.Application.DTOs;

namespace GG.Accommodation.Application.Validators;

// --- Validator for CreateSalesPropertyDto ---
public class CreateSalesPropertyDtoValidator : AbstractValidator<CreateSalesPropertyDto>
{
    public CreateSalesPropertyDtoValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Price.Amount).GreaterThan(0);
        RuleFor(x => x.ListPrice).GreaterThan(0);
        RuleFor(x => x.Address.Street).NotEmpty();
        RuleFor(x => x.Address.City).NotEmpty();
        RuleFor(x => x.Address.State).NotEmpty();
        RuleFor(x => x.Address.ZipCode).NotEmpty();
    }
}
