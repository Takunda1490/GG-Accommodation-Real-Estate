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
    Task AddAsync(Payment payment);
    void Update(Payment payment);
    void Remove(Payment payment);
    Task<bool> ExistsAsync(Guid id);
    Task<int> CountByTenantAsync(Guid tenantId);
    Task<decimal> GetTotalPaidByTenantAsync(Guid tenantId);
}
