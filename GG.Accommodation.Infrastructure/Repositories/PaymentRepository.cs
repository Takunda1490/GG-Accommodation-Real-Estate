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
                .ThenInclude(l => l.Property)
            .Include(p => p.Tenant)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<IEnumerable<Payment>> GetByTenantIdAsync(Guid tenantId)
    {
        return await _context
            .Payments.Include(p => p.Lease)
                .ThenInclude(l => l.Property)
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
                .ThenInclude(l => l.Property)
            .Where(p => p.Status == status)
            .OrderBy(p => p.DueDate)
            .ToListAsync();
    }

    public async Task<IEnumerable<Payment>> GetOverduePaymentsAsync(DateTime asOfDate)
    {
        return await _context
            .Payments.Include(p => p.Tenant)
            .Include(p => p.Lease)
                .ThenInclude(l => l.Property)
            .Where(p => p.Status == PaymentStatus.Pending && p.DueDate < asOfDate)
            .OrderBy(p => p.DueDate)
            .ToListAsync();
    }

    public async Task<(IEnumerable<Payment> Items, int TotalCount)> GetAllPagedAsync(
        PaymentStatus? status,
        Guid? tenantId,
        Guid? leaseId,
        string? search,
        int page,
        int pageSize,
        string? sort = null,
        string? dir = null
    )
    {
        var query = _context
            .Payments.AsNoTracking()
            .Include(p => p.Lease)
                .ThenInclude(l => l.Property)
            .Include(p => p.Tenant)
            .AsQueryable();

        if (status.HasValue)
            query = query.Where(p => p.Status == status.Value);
        if (tenantId.HasValue)
            query = query.Where(p => p.TenantId == tenantId.Value);
        if (leaseId.HasValue)
            query = query.Where(p => p.LeaseId == leaseId.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{search.Trim()}%";
            query = query.Where(p =>
                EF.Functions.ILike(p.Period, pattern)
                || (p.TransactionId != null && EF.Functions.ILike(p.TransactionId, pattern))
                || (p.Tenant != null && EF.Functions.ILike(p.Tenant.FullName, pattern))
                || (p.Tenant != null && EF.Functions.ILike(p.Tenant.Email, pattern))
                || (
                    p.Lease != null
                    && p.Lease.Property != null
                    && EF.Functions.ILike(p.Lease.Property.Title, pattern)
                )
            );
        }

        var total = await query.CountAsync();

        var desc = string.Equals(dir, "desc", StringComparison.OrdinalIgnoreCase);
        IOrderedQueryable<Payment> ordered = sort switch
        {
            "amount" => desc
                ? query.OrderByDescending(p => p.Amount.Amount)
                : query.OrderBy(p => p.Amount.Amount),
            "period" => desc
                ? query.OrderByDescending(p => p.Period)
                : query.OrderBy(p => p.Period),
            "tenant" => desc
                ? query.OrderByDescending(p => p.Tenant != null ? p.Tenant.FullName : "")
                : query.OrderBy(p => p.Tenant != null ? p.Tenant.FullName : ""),
            "property" => desc
                ? query.OrderByDescending(p =>
                    p.Lease != null && p.Lease.Property != null ? p.Lease.Property.Title : ""
                )
                : query.OrderBy(p =>
                    p.Lease != null && p.Lease.Property != null ? p.Lease.Property.Title : ""
                ),
            _ => desc ? query.OrderByDescending(p => p.DueDate) : query.OrderBy(p => p.DueDate),
        };

        var items = await ordered
            .Skip((Math.Max(page, 1) - 1) * pageSize)
            .Take(Math.Clamp(pageSize, 1, 100))
            .ToListAsync();

        return (items, total);
    }

    public async Task<decimal> GetTotalPaidAsync()
    {
        var sum = await _context
            .Payments.Where(p => p.Status == PaymentStatus.Paid)
            .Select(p => (decimal?)p.Amount.Amount)
            .SumAsync();
        return sum ?? 0m;
    }

    public async Task<Dictionary<string, int>> GetStatusCountsAsync()
    {
        var rows = await _context
            .Payments.GroupBy(p => p.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync();

        return rows.ToDictionary(r => r.Status.ToString(), r => r.Count);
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

    public async Task<Payment?> GetByTransactionIdAsync(string transactionId)
    {
        return await _context
            .Payments.Include(p => p.Lease)
                .ThenInclude(l => l.Property)
            .Include(p => p.Tenant)
            .FirstOrDefaultAsync(p => p.TransactionId == transactionId);
    }

    public async Task<IEnumerable<Payment>> GetUpcomingPaymentsAsync(int withinDays)
    {
        var now = DateTime.UtcNow;
        return await _context
            .Payments.AsNoTracking()
            .Where(p =>
                p.Status == PaymentStatus.Pending
                && p.DueDate >= now
                && p.DueDate <= now.AddDays(withinDays)
            )
            .OrderBy(p => p.DueDate)
            .ToListAsync();
    }
}
