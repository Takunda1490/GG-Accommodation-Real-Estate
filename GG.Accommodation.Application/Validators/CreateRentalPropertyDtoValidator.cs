using FluentValidation;
using GG.Accommodation.Application.DTOs;

namespace GG.Accommodation.Application.Validators;

// --- Validator for CreateRentalPropertyDto ---
public class CreateRentalPropertyDtoValidator : AbstractValidator<CreateRentalPropertyDto>
{
    public CreateRentalPropertyDtoValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Price.Amount).GreaterThan(0);
        RuleFor(x => x.MonthlyRent).GreaterThan(0);
        RuleFor(x => x.SecurityDeposit).GreaterThanOrEqualTo(0);
        RuleFor(x => x.Address.Street).NotEmpty();
        RuleFor(x => x.Address.City).NotEmpty();
        RuleFor(x => x.Address.State).NotEmpty();
        RuleFor(x => x.Address.ZipCode).NotEmpty();

        // Paywall: if paywalled, access fee must be positive
        RuleFor(x => x)
            .Must(x => !x.IsPaywalled || x.AccessFee > 0)
            .WithMessage("AccessFee must be greater than 0 when IsPaywalled is true.");
    }
}
