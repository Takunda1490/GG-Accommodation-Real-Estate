namespace GG.Accommodation.Domain.ValueObjects;

// --- Address value object ---
// Immutable address record used as an owned entity within Property.
public record Address
{
    public string Street { get; init; } = string.Empty;
    public string City { get; init; } = string.Empty;
    public string State { get; init; } = string.Empty;
    public string ZipCode { get; init; } = string.Empty;

    public Address() { }

    public Address(string street, string city, string state, string zipCode)
    {
        Street = street;
        City = city;
        State = state;
        ZipCode = zipCode;
    }

    public override string ToString() => $"{Street}, {City}, {State} {ZipCode}";
}
