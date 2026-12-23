using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GG.Accommodation.Infrastructure.Repositories;

public class PaymentRepository : IPaymentRepository
{
    private readonly AppDbContext _context;

    public PaymentRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Payment?> GetByIdAsync(Guid id)
    {
        return await _context
            .Payments.Include(p => p.Lease)
            .Include(p => p.Tenant)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<IEnumerable<Payment>> GetByTenantIdAsync(Guid tenantId)
    {
        return await _context
            .Payments.Include(p => p.Lease)
            .Where(p => p.TenantId == tenantId)
            .OrderByDescending(p => p.DueDate)
            .ToListAsync();
    }

    public async Task<IEnumerable<Payment>> GetByLeaseIdAsync(Guid leaseId)
    {
        return await _context
            .Payments.Where(p => p.LeaseId == leaseId)
            .OrderBy(p => p.DueDate)
            .ToListAsync();
    }

    public async Task<IEnumerable<Payment>> GetByStatusAsync(PaymentStatus status)
    {
        return await _context
            .Payments.Include(p => p.Tenant)
            .Include(p => p.Lease)
            .Where(p => p.Status == status)
            .OrderBy(p => p.DueDate)
            .ToListAsync();
    }

    public async Task<IEnumerable<Payment>> GetOverduePaymentsAsync(DateTime asOfDate)
    {
        return await _context
            .Payments.Include(p => p.Tenant)
            .Include(p => p.Lease)
            .Where(p => p.Status == PaymentStatus.Pending && p.DueDate < asOfDate)
            .OrderBy(p => p.DueDate)
            .ToListAsync();
    }

    public async Task AddAsync(Payment payment)
    {
        await _context.Payments.AddAsync(payment);
        await _context.SaveChangesAsync();
    }

        public void Update(Payment payment)
    {
        _context.Payments.Update(payment);
        _context.SaveChanges();
    }

    public void Remove(Payment payment)
    {
        _context.Payments.Remove(payment);
        _context.SaveChanges();
    }

    public async Task<bool> ExistsAsync(Guid id)
    {
        return await _context.Payments.AnyAsync(p => p.Id == id);
    }

    public async Task<int> CountByTenantAsync(Guid tenantId)
    {
        return await _context.Payments.CountAsync(p => p.TenantId == tenantId);
    }

    public async Task<decimal> GetTotalPaidByTenantAsync(Guid tenantId)
    {
        return await _context
            .Payments.Where(p => p.TenantId == tenantId && p.Status == PaymentStatus.Paid)
            .SumAsync(p => p.Amount.Amount);
    }
}
