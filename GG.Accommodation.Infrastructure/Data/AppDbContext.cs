using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace GG.Accommodation.Infrastructure.Data;

// --- EF Core DbContext ---
// Configures database entities, owned value objects, soft-delete filters, and migrations.
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options) { }

    // DbSets for all entities
    public DbSet<User> Users { get; set; }
    public DbSet<Property> Properties { get; set; }
    public DbSet<Lease> Leases { get; set; }
    public DbSet<PropertyImage> PropertyImages { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<Payment> Payments { get; set; }
    public DbSet<ListingAccess> ListingAccess { get; set; }
    public DbSet<AuditLog> AuditLogs { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ============================================================
        // Explicit table name mappings (match existing PascalCase tables)
        // ============================================================
        modelBuilder.Entity<User>().ToTable("Users");
        modelBuilder.Entity<Property>().ToTable("Properties");
        modelBuilder.Entity<Lease>().ToTable("Leases");
        modelBuilder.Entity<PropertyImage>().ToTable("PropertyImages");
        modelBuilder.Entity<Notification>().ToTable("Notifications");
        modelBuilder.Entity<Payment>().ToTable("Payments");
        modelBuilder.Entity<ListingAccess>().ToTable("ListingAccess");
        modelBuilder.Entity<AuditLog>().ToTable("AuditLogs");

        // ============================================================
        // Soft delete query filters (IsDeleted = false)
        // ============================================================
        // Use IsDeleted != true to handle potential NULL values in existing data
        // (NULL != true evaluates to true in PostgreSQL, so NULLs are included)
        modelBuilder.Entity<User>().HasQueryFilter(e => e.IsDeleted != true);
        modelBuilder.Entity<Property>().HasQueryFilter(e => e.IsDeleted != true);
        modelBuilder.Entity<Lease>().HasQueryFilter(e => e.IsDeleted != true);
        modelBuilder.Entity<PropertyImage>().HasQueryFilter(e => e.IsDeleted != true);
        modelBuilder.Entity<Notification>().HasQueryFilter(e => e.IsDeleted != true);
        modelBuilder.Entity<Payment>().HasQueryFilter(e => e.IsDeleted != true);
        modelBuilder.Entity<ListingAccess>().HasQueryFilter(e => e.IsDeleted != true);

        // ============================================================
        // Entity configurations
        // ============================================================

        // User
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(e => e.Email).IsUnique();
            entity.Property(e => e.Email).IsRequired();
            entity.Property(e => e.FullName).IsRequired();
        });

        // Property (TPH - discriminator on ListingType)
        modelBuilder.Entity<Property>(entity =>
        {
            entity
                .HasDiscriminator<ListingType>("ListingType")
                .HasValue<RentalProperty>(ListingType.Rental)
                .HasValue<SalesProperty>(ListingType.Sale);
            entity.HasIndex(e => e.ListingType);
            entity.HasIndex(e => e.Status);
            entity.HasIndex(e => e.LandlordId);
            entity.HasIndex(e => e.AgentId);

            // Address as owned value object
            entity.OwnsOne(
                p => p.Address,
                address =>
                {
                    address.Property(a => a.Street).HasColumnName("Street");
                    address.Property(a => a.City).HasColumnName("City");
                    address.Property(a => a.State).HasColumnName("State");
                    address.Property(a => a.ZipCode).HasColumnName("ZipCode");
                }
            );

            // Price as owned value object
            entity.OwnsOne(
                p => p.Price,
                price =>
                {
                    price.Property(p => p.Amount).HasColumnName("PriceAmount");
                    price.Property(p => p.Currency).HasColumnName("PriceCurrency");
                }
            );
        });

        // Lease
        modelBuilder.Entity<Lease>(entity =>
        {
            entity.HasIndex(e => e.PropertyId);
            entity.HasIndex(e => e.TenantId);
            entity.HasIndex(e => e.LandlordId);
            entity.HasIndex(e => e.AgentId);

            // MonthlyRent as owned value object
            entity.OwnsOne(
                l => l.MonthlyRent,
                rent =>
                {
                    rent.Property(r => r.Amount).HasColumnName("MonthlyRentAmount");
                    rent.Property(r => r.Currency).HasColumnName("MonthlyRentCurrency");
                }
            );

            // SecurityDeposit as owned value object
            entity.OwnsOne(
                l => l.SecurityDeposit,
                deposit =>
                {
                    deposit.Property(d => d.Amount).HasColumnName("SecurityDepositAmount");
                    deposit.Property(d => d.Currency).HasColumnName("SecurityDepositCurrency");
                }
            );

            // Relationships (multiple User FKs — need explicit HasOne to
            // disambiguate: Tenant, Landlord, Agent all point at Users).
            entity
                .HasOne(l => l.Property)
                .WithMany()
                .HasForeignKey(l => l.PropertyId)
                .OnDelete(DeleteBehavior.Restrict);

            entity
                .HasOne(l => l.Tenant)
                .WithMany()
                .HasForeignKey(l => l.TenantId)
                .OnDelete(DeleteBehavior.Restrict);

            entity
                .HasOne(l => l.Landlord)
                .WithMany()
                .HasForeignKey(l => l.LandlordId)
                .OnDelete(DeleteBehavior.Restrict);

            entity
                .HasOne(l => l.Agent)
                .WithMany()
                .HasForeignKey(l => l.AgentId)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // PropertyImage
        modelBuilder.Entity<PropertyImage>(entity =>
        {
            entity.HasIndex(e => e.PropertyId);
            entity.HasIndex(e => e.SortOrder);
            entity.Property(e => e.ImageUrl).IsRequired();
            entity.Property(e => e.ImageKitFileId).IsRequired();
        });

                // Notification
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.IsRead);
            entity.HasIndex(e => e.Type);
            entity.HasIndex(e => e.CreatedAt);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Message).IsRequired().HasMaxLength(2000);
            entity.Property(e => e.RelatedEntityType).HasMaxLength(100);

            entity
                .HasOne(n => n.User)
                .WithMany()
                .HasForeignKey(n => n.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // AuditLog
        modelBuilder.Entity<AuditLog>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.EntityType).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Action).IsRequired().HasMaxLength(100);
            entity.Property(e => e.PerformedByEmail).IsRequired().HasMaxLength(320);
            entity.Property(e => e.Details).HasMaxLength(4000);
            entity.HasIndex(e => e.Timestamp);
            entity.HasIndex(e => new { e.EntityType, e.EntityId });
        });

        // Payment
        modelBuilder.Entity<Payment>(entity =>
        {
            entity.HasIndex(e => e.LeaseId);
            entity.HasIndex(e => e.TenantId);
            entity.HasIndex(e => e.Status);
            entity.HasIndex(e => e.DueDate);

            entity.Property(e => e.Period).IsRequired().HasMaxLength(20);
            entity.Property(e => e.TransactionId).HasMaxLength(100);
            entity.Property(e => e.PaymentMethod).HasMaxLength(50);
            entity.Property(e => e.Notes).HasMaxLength(500);

            // Amount as owned value object
            entity.OwnsOne(
                p => p.Amount,
                amount =>
                {
                    amount.Property(a => a.Amount).HasColumnName("Amount");
                    amount.Property(a => a.Currency).HasColumnName("Currency");
                }
            );

            // Relationships
            entity
                .HasOne(p => p.Lease)
                .WithMany()
                .HasForeignKey(p => p.LeaseId)
                .OnDelete(DeleteBehavior.Restrict);

            entity
                .HasOne(p => p.Tenant)
                .WithMany()
                .HasForeignKey(p => p.TenantId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // ListingAccess
        modelBuilder.Entity<ListingAccess>(entity =>
        {
            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.PropertyId);
            entity.HasIndex(e => e.Status);
            entity.HasIndex(e => e.TransactionId);

            entity.Property(e => e.Currency).HasMaxLength(10);
            entity.Property(e => e.TransactionId).HasMaxLength(100);
            entity.Property(e => e.PaymentMethod).HasMaxLength(50);

            // Relationships
            entity
                .HasOne(l => l.User)
                .WithMany()
                .HasForeignKey(l => l.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity
                .HasOne(l => l.Property)
                .WithMany()
                .HasForeignKey(l => l.PropertyId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }

    // Overrides SaveChanges to update soft-delete timestamps on deleted entities
    public override int SaveChanges()
    {
        UpdateSoftDeleteTimestamps();
        return base.SaveChanges();
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        UpdateSoftDeleteTimestamps();
        return base.SaveChangesAsync(cancellationToken);
    }

    // Marks deleted entities as soft-deleted instead of hard delete
    private void UpdateSoftDeleteTimestamps()
    {
        foreach (var entry in ChangeTracker.Entries<AuditableEntity>())
        {
            if (entry.State == EntityState.Deleted)
            {
                entry.State = EntityState.Modified;
                entry.CurrentValues["IsDeleted"] = true;
                entry.CurrentValues["DeletedAt"] = DateTime.UtcNow;
            }
        }
    }
}
