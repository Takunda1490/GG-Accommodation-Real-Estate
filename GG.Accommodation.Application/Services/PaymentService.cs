using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;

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

    public async Task<IEnumerable<PaymentDto>> GetMyPaymentsAsync(
        Guid currentUserId,
        string currentUserRole
    )
    {
        // Only tenants and admins can view payment history
        if (currentUserRole != "Tenant" && currentUserRole != "Admin")
            throw new UnauthorizedAccessException("Only tenants can view payment history");

        var payments = await _paymentRepository.GetByTenantIdAsync(currentUserId);
        return _mapper.Map<IEnumerable<PaymentDto>>(payments);
    }

    public async Task<(IEnumerable<PaymentDto> Items, int TotalCount)> GetAllPaymentsAsync(
        string? status,
        string? search,
        int page,
        int pageSize,
        string currentUserRole,
        string? sort = null,
        string? dir = null
    )
    {
        if (currentUserRole != "Admin")
            throw new UnauthorizedAccessException("Only admins can list all payments.");

        PaymentStatus? statusEnum = null;
        if (
            !string.IsNullOrWhiteSpace(status)
            && Enum.TryParse<PaymentStatus>(status, ignoreCase: true, out var parsed)
            && Enum.IsDefined(parsed)
        )
            statusEnum = parsed;

        var (items, total) = await _paymentRepository.GetAllPagedAsync(
            statusEnum,
            null,
            null,
            search,
            page,
            pageSize,
            sort,
            dir
        );
        return (_mapper.Map<IEnumerable<PaymentDto>>(items), total);
    }

    public async Task<decimal> GetTotalPaidAsync() => await _paymentRepository.GetTotalPaidAsync();

    public async Task<Dictionary<string, int>> GetStatusCountsAsync() =>
        await _paymentRepository.GetStatusCountsAsync();
}
