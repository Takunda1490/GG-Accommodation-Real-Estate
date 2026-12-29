using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Domain.Interfaces;

public interface IPaymentRepository
{
    Task<Payment?> GetByIdAsync(Guid id);
    Task<IEnumerable<Payment>> GetByTenantIdAsync(Guid tenantId);
    Task<IEnumerable<Payment>> GetByLeaseIdAsync(Guid leaseId);
    Task<IEnumerable<Payment>> GetByStatusAsync(PaymentStatus status);
    Task<IEnumerable<Payment>> GetOverduePaymentsAsync(DateTime asOfDate);
    Task<(IEnumerable<Payment> Items, int TotalCount)> GetAllPagedAsync(
        PaymentStatus? status,
        Guid? tenantId,
        Guid? leaseId,
        string? search,
        int page,
        int pageSize,
        string? sort = null,
        string? dir = null
    );
    Task<decimal> GetTotalPaidAsync();
    Task<Dictionary<string, int>> GetStatusCountsAsync();
    Task AddAsync(Payment payment);
    void Update(Payment payment);
    void Remove(Payment payment);
    Task<bool> ExistsAsync(Guid id);
    Task<int> CountByTenantAsync(Guid tenantId);
    Task<decimal> GetTotalPaidByTenantAsync(Guid tenantId);
    Task<Payment?> GetByTransactionIdAsync(string transactionId);
    Task<IEnumerable<Payment>> GetUpcomingPaymentsAsync(int withinDays);
}
