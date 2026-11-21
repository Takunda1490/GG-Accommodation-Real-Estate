using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Interfaces;
using AutoMapper;

namespace GG.Accommodation.Application.Services;

public class PaymentService : IPaymentService
{
    private readonly IPaymentRepository _paymentRepository;
    private readonly IMapper _mapper;

    public PaymentService(IPaymentRepository paymentRepository, IMapper mapper)
    {
        _paymentRepository = paymentRepository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<PaymentDto>> GetMyPaymentsAsync(Guid currentUserId, string currentUserRole)
    {
        // Only tenants and admins can view payment history
        if (currentUserRole != "Tenant" && currentUserRole != "Admin")
            throw new UnauthorizedAccessException("Only tenants can view payment history");

        var payments = await _paymentRepository.GetByTenantIdAsync(currentUserId);
        return _mapper.Map<IEnumerable<PaymentDto>>(payments);
    }
}
