namespace GG.Accommodation.Domain.ValueObjects;

// --- Money value object ---
// Immutable monetary amount with currency. Supports addition of same-currency amounts.
public record Money
{
    public decimal Amount { get; init; }
    public string Currency { get; init; } = "USD";

    public Money() { }

    public Money(decimal amount, string currency = "USD")
    {
        Amount = amount;
        Currency = currency;
    }

    // Adds two Money amounts (must be same currency)
    public static Money operator +(Money left, Money right)
    {
        if (left.Currency != right.Currency)
            throw new InvalidOperationException("Cannot add money with different currencies.");
        return new Money(left.Amount + right.Amount, left.Currency);
    }

    public override string ToString() => $"{Amount:C} {Currency}";
}
