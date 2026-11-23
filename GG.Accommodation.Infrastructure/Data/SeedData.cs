using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.ValueObjects;
using GG.Accommodation.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace GG.Accommodation.Infrastructure.Data;

// --- Database seeder ---
// Runs migrations on startup and seeds initial users, properties, a lease and payments.
// Users are created with their Supabase auth GUID as the local Id so that
// ownership columns (LandlordId, TenantId, AgentId) match auth.users.id.
// When a real account already exists with the same role (for example the Google
// OAuth account signing in to the dashboards) that account is reused for the demo
// data so the /my endpoints return seeded rows for it.
public static class SeedData
{
    public static async Task Initialize(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        // Ensure database is created and migrations applied
        context.Database.Migrate();

        var adminUser = await ResolveUserAsync(
            context,
            "admin@ggaccommodation.com",
            Role.Admin,
            "Admin User",
            "+1-555-0001"
        );
        var agentUser = await ResolveUserAsync(
            context,
            "agent@ggaccommodation.com",
            Role.Agent,
            "Sarah Agent",
            "+1-555-0002"
        );
        var landlordUser = await ResolveUserAsync(
            context,
            "landlord@ggaccommodation.com",
            Role.Landlord,
            "Bob Landlord",
            "+1-555-0003"
        );
        var tenantUser = await ResolveUserAsync(
            context,
            "tenant@ggaccommodation.com",
            Role.Tenant,
            "Alice Tenant",
            "+1-555-0004"
        );

        // ============================================================
        // Create Properties (if none exist)
        // ============================================================
        if (!context.Properties.Any())
        {
            var address1 = new Address("123 Main St", "Seattle", "WA", "98101");
            var address2 = new Address("456 Oak Ave", "Portland", "OR", "97201");
            var address3 = new Address("789 Pine Rd", "Seattle", "WA", "98102");

            var rentalProperty = new RentalProperty(
                title: "Modern 2BR Apartment Downtown",
                description: "Bright apartment with city views, walking distance to transit.",
                address: address1,
                price: new Money(2400m, "USD"),
                landlordId: landlordUser.Id,
                agentId: agentUser.Id,
                bedrooms: 2,
                bathrooms: 1,
                squareFeet: 850,
                monthlyRent: 2400m,
                securityDeposit: 2400m
            );

            var salesProperty = new SalesProperty(
                title: "Charming 3BR Family Home",
                description: "Spacious home with backyard in quiet neighborhood.",
                address: address2,
                price: new Money(450000m, "USD"),
                landlordId: landlordUser.Id,
                agentId: agentUser.Id,
                bedrooms: 3,
                bathrooms: 2,
                squareFeet: 1800,
                listPrice: 450000m
            );

            var rentalProperty2 = new RentalProperty(
                title: "Cozy Studio Near University",
                description: "Furnished studio ideal for students or professionals.",
                address: address3,
                price: new Money(1350m, "USD"),
                landlordId: landlordUser.Id,
                agentId: agentUser.Id,
                bedrooms: 0,
                bathrooms: 1,
                squareFeet: 400,
                monthlyRent: 1350m,
                securityDeposit: 1350m
            );

            context.Properties.AddRange(rentalProperty, salesProperty, rentalProperty2);
            await context.SaveChangesAsync();
        }

        // Re-fetch rental property by title (works whether just created or already existed)
        var existingRentalProperty = context
            .Properties.OfType<RentalProperty>()
            .FirstOrDefault(p => p.Title == "Modern 2BR Apartment Downtown");

        // Seed property images for existing/seeded properties (idempotent)
        var properties = await context.Properties.Include(p => p.Images).ToListAsync();
        var imageMap = new Dictionary<string, string[]>
        {
            ["Modern 2BR Apartment Downtown"] = new[]
            {
                "/property-images/property_1.jpg",
                "/property-images/property_2.jpg",
                "/property-images/property_3.jpg",
            },
            ["Charming 3BR Family Home"] = new[]
            {
                "/property-images/property_4.jpg",
                "/property-images/property_5.jpg",
                "/property-images/property_6.jpg",
            },
            ["Cozy Studio Near University"] = new[]
            {
                "/property-images/property_7.jpg",
                "/property-images/property_8.jpg",
                "/property-images/property_9.jpg",
            },
        };

        var imagesAdded = false;
        foreach (var property in properties)
        {
            if (property.Images.Any())
                continue;
            if (!imageMap.TryGetValue(property.Title, out var urls))
                continue;

            for (var i = 0; i < urls.Length; i++)
            {
                property.AddImage(urls[i], $"seed-{property.Id}-{i}", i, i == 0);
            }
            imagesAdded = true;
        }

        if (imagesAdded)
        {
            try
            {
                await context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                // Images may have been added by another process; ignore
            }
        }

        // ============================================================
        // Create Lease (if none exist)
        // ============================================================
        var lease = context.Leases.OrderBy(l => l.StartDate).FirstOrDefault();

        if (lease == null && existingRentalProperty != null)
        {
            lease = new Lease(
                propertyId: existingRentalProperty.Id,
                tenantId: tenantUser.Id,
                landlordId: landlordUser.Id,
                agentId: agentUser.Id,
                startDate: new DateTime(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc),
                endDate: new DateTime(2027, 11, 30, 0, 0, 0, DateTimeKind.Utc),
                monthlyRent: new Money(2400m, "USD"),
                securityDeposit: new Money(2400m, "USD")
            );

            context.Leases.Add(lease);
            await context.SaveChangesAsync();
        }

        // The domain default lease status is lowercase "active"; the dashboards and
        // GetMyActiveLeaseAsync expect "Active". Normalize existing seed rows too.
        if (lease != null && lease.Status != "Active")
        {
            lease.ChangeStatus("Active");
            await context.SaveChangesAsync();
        }

        // ============================================================
        // Create demo Payments (if none exist) so tenant/admin pages have data
        // ============================================================
        if (lease != null && !context.Payments.Any())
        {
            var paidJan = new Payment(
                leaseId: lease.Id,
                tenantId: lease.TenantId,
                amount: new Money(2400m, "USD"),
                dueDate: new DateTime(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc),
                period: "2026-12"
            );
            paidJan.MarkAsPaid(
                transactionId: "seed-txn-2026-12",
                paymentMethod: "Card",
                paidDate: new DateTime(2026, 12, 1, 9, 30, 0, DateTimeKind.Utc)
            );

            var paidFeb = new Payment(
                leaseId: lease.Id,
                tenantId: lease.TenantId,
                amount: new Money(2400m, "USD"),
                dueDate: new DateTime(2027, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                period: "2027-01"
            );
            paidFeb.MarkAsPaid(
                transactionId: "seed-txn-2027-01",
                paymentMethod: "Card",
                paidDate: new DateTime(2027, 1, 1, 10, 15, 0, DateTimeKind.Utc)
            );

            var pendingMar = new Payment(
                leaseId: lease.Id,
                tenantId: lease.TenantId,
                amount: new Money(2400m, "USD"),
                dueDate: new DateTime(2027, 2, 1, 0, 0, 0, DateTimeKind.Utc),
                period: "2027-02"
            );

            context.Payments.AddRange(paidJan, paidFeb, pendingMar);
            await context.SaveChangesAsync();
        }

        _ = adminUser;
    }

    // Resolves the demo user for a role:
    //   1. an existing user with the seed email,
    //   2. any existing account already holding that role (e.g. the OAuth sign-in),
    //   3. a new user keyed to the matching Supabase auth GUID.
    private static async Task<User> ResolveUserAsync(
        AppDbContext context,
        string email,
        Role role,
        string fullName,
        string phone
    )
    {
        var existing = context.Users.FirstOrDefault(u => u.Email == email);
        if (existing != null)
            return existing;

        var roleMatch = context.Users.FirstOrDefault(u => u.Role == role);
        if (roleMatch != null)
            return roleMatch;

        var authId = await GetSupabaseAuthIdAsync(context, email);
        var created = User.WithSupabaseId(authId, email, fullName, role, phone);
        context.Users.Add(created);
        await context.SaveChangesAsync();
        return created;
    }

    private static async Task<Guid> GetSupabaseAuthIdAsync(AppDbContext context, string email)
    {
        // Query auth.users by email to get the Supabase auth GUID.
        // If no auth user exists yet, or if the auth schema is not accessible,
        // return a new local GUID (the provisioning trigger will create a matching
        // row when the user signs up).
        try
        {
            var connection = context.Database.GetDbConnection();
            var shouldClose = connection.State != System.Data.ConnectionState.Open;
            if (shouldClose)
                await connection.OpenAsync();

            await using var cmd = connection.CreateCommand();
            cmd.CommandText = "SELECT id FROM auth.users WHERE email = @email";
            var param = cmd.CreateParameter();
            param.ParameterName = "@email";
            param.Value = email;
            cmd.Parameters.Add(param);

            var result = await cmd.ExecuteScalarAsync();

            if (shouldClose)
                await connection.CloseAsync();

            if (result != null && result is Guid guid && guid != Guid.Empty)
                return guid;
        }
        catch (Exception)
        {
            // auth.users schema may not be accessible from this connection
            // Fall through to generate a new GUID
        }

        return Guid.NewGuid();
    }
}
