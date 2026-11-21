using GG.Accommodation.Domain.Interfaces;

namespace GG.Accommodation.Infrastructure.Repositories;

// --- Unit of work interface ---
// Groups all repositories and coordinates SaveChanges.
public interface IUnitOfWork
{
    IPropertyRepository Properties { get; }
    ILeaseRepository Leases { get; }
    IUserRepository Users { get; }
    IPaymentRepository Payments { get; }
    Task<int> SaveChangesAsync();
    void Dispose();
}
