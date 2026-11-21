using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Infrastructure.Data;

namespace GG.Accommodation.Infrastructure.Repositories;

// --- Unit of work implementation ---
// Wraps AppDbContext and instantiates all repositories.
public class UnitOfWork : IUnitOfWork
{
    private readonly AppDbContext _context;
private PaymentRepository? _paymentRepository;

public IPaymentRepository Payments => _paymentRepository ??= new PaymentRepository(_context);
    public IPropertyRepository Properties { get; }
    public ILeaseRepository Leases { get; }
    public IUserRepository Users { get; }

    public UnitOfWork(AppDbContext context)
    {
        _context = context;
        Properties = new PropertyRepository(_context);
        Leases = new LeaseRepository(_context);
        Users = new UserRepository(_context);
    }

    public async Task<int> SaveChangesAsync()
    {
        return await _context.SaveChangesAsync();
    }

    public void Dispose()
    {
        _context.Dispose();
    }
}
