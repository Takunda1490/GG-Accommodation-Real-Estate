using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Application.Interfaces;

namespace GG.Accommodation.Application.Services;

public class PaymentService : IPaymentService
{
    private readonly IPaymentRepository _paymentRepository;
    private readonly IMapper _mapper;
    private readonly IPaynowService _paynowService;

    public PaymentService(IPaymentRepository paymentRepository, IMapper mapper,IPaynowService paynowService)
    {
        _paymentRepository = paymentRepository;
        _mapper = mapper;
        _paynowService = paynowService;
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

    public async Task<bool> MarkPaymentAsPaidAsync(
        Guid id,
        string? transactionId,
        string? paymentMethod,
        string currentUserRole
    )
    {
        if (currentUserRole != "Admin")
            throw new UnauthorizedAccessException("Only admins can mark payments as paid.");
        var payment = await _paymentRepository.GetByIdAsync(id);
        if (payment == null)
            return false;
        payment.MarkAsPaid(
            string.IsNullOrWhiteSpace(transactionId) ? $"ADMIN-{Guid.NewGuid():N}" : transactionId,
            string.IsNullOrWhiteSpace(paymentMethod) ? "Admin-manual" : paymentMethod
        );
        _paymentRepository.Update(payment);
        return true;
    }

    public async Task<bool> MarkPaymentAsRefundedAsync(
        Guid id,
        string? notes,
        string currentUserRole
    )
    {
        if (currentUserRole != "Admin")
            throw new UnauthorizedAccessException("Only admins can refund payments.");
        var payment = await _paymentRepository.GetByIdAsync(id);
        if (payment == null)
            return false;
        payment.MarkAsRefunded(notes);
        _paymentRepository.Update(payment);
        return true;
    }

    public async Task<bool> MarkPaymentAsFailedAsync(Guid id, string? notes, string currentUserRole)
    {
        if (currentUserRole != "Admin")
            throw new UnauthorizedAccessException("Only admins can mark payments as failed.");
        var payment = await _paymentRepository.GetByIdAsync(id);
        if (payment == null)
            return false;
        payment.MarkAsFailed(notes);
        _paymentRepository.Update(payment);
        return true;
    }

    public async Task<PaymentPurchaseResponseDto> InitiatePaymentPurchaseAsync(
    Guid paymentId, Guid currentUserId, string email, string phone,
    string returnUrl, string resultUrl, string currentUserRole)
{
    if (currentUserRole != "Tenant" && currentUserRole != "Admin")
        throw new UnauthorizedAccessException("Only tenants can initiate rent payments.");

    var payment = await _paymentRepository.GetByIdAsync(paymentId);
    if (payment == null) throw new KeyNotFoundException("Payment not found.");
    if (payment.TenantId != currentUserId)
        throw new UnauthorizedAccessException("You can only pay your own payments.");
    if (payment.Status != PaymentStatus.Pending && payment.Status != PaymentStatus.Overdue)
        throw new InvalidOperationException("Payment is not payable.");

    var reference = $"PAY-{paymentId:N}";
    var init = await _paynowService.InitiatePaymentAsync(
        reference, payment.Amount.Amount, email, phone, returnUrl, resultUrl,
        description: $"Rent payment {payment.Period}");

    if (!init.Success)
        return new PaymentPurchaseResponseDto(string.Empty, string.Empty, false, init.Error);

    payment.SetPendingTransaction(init.PaynowReference);
    _paymentRepository.Update(payment);

    return new PaymentPurchaseResponseDto(init.PaynowReference, init.RedirectUrl, true);
}

public async Task ConfirmPaymentFromWebhookAsync(string paynowReference, bool isPaid)
{
    var payment = await _paymentRepository.GetByTransactionIdAsync(paynowReference);
    if (payment == null) return;

    if (isPaid)
        payment.MarkAsPaid(paynowReference, "Paynow");
    else
        payment.MarkAsFailed("Paynow payment failed");

    _paymentRepository.Update(payment);
}
}
