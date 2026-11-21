using FluentValidation;
using GG.Accommodation.Application.DTOs;

namespace GG.Accommodation.Application.Validators;

// --- Validator for CreateLeaseDto ---
public class CreateLeaseDtoValidator : AbstractValidator<CreateLeaseDto>
{
    public CreateLeaseDtoValidator()
    {
        RuleFor(x => x.StartDate).LessThan(x => x.EndDate);
        RuleFor(x => x.MonthlyRent.Amount).GreaterThan(0);
        RuleFor(x => x.SecurityDeposit.Amount).GreaterThanOrEqualTo(0);
    }
}
