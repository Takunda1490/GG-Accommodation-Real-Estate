using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Application.Services;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Domain.ValueObjects;
using Moq;
using Xunit;

namespace GG.Accommodation.Tests.Unit.Application.Services;

public class PaymentService_GetMyPaymentsAsync_Tests
{
    private readonly Mock<IPaymentRepository> _repoMock;
    private readonly IMapper _mapper;
    private readonly PaymentService _service;

    public PaymentService_GetMyPaymentsAsync_Tests()
    {
        _repoMock = new Mock<IPaymentRepository>();
        var config = new MapperConfiguration(cfg =>
        {
            cfg.CreateMap<Money, decimal>().ConvertUsing(src => src.Amount);
            cfg.CreateMap<Payment, GG.Accommodation.Application.DTOs.PaymentDto>()
                .ForMember(d => d.Id, o => o.MapFrom(s => s.Id))
                .ForMember(d => d.LeaseId, o => o.MapFrom(s => s.LeaseId))
                .ForMember(d => d.TenantId, o => o.MapFrom(s => s.TenantId))
                .ForMember(d => d.Amount, o => o.MapFrom(s => s.Amount))
                .ForMember(d => d.DueDate, o => o.MapFrom(s => s.DueDate))
                .ForMember(d => d.PaidDate, o => o.MapFrom(s => s.PaidDate))
                .ForMember(d => d.Status, o => o.MapFrom(s => s.Status.ToString()))
                .ForMember(d => d.Period, o => o.MapFrom(s => s.Period));
        });
        _mapper = config.CreateMapper();
        _service = new PaymentService(
            _repoMock.Object,
            _mapper,
            Mock.Of<IPaynowService>(),
            Mock.Of<IAuditService>(),
            Mock.Of<ICurrentUser>(),
            Mock.Of<GG.Accommodation.Application.Interfaces.IEmailService>()
        );
    }

    [Fact]
    public async Task GetMyPaymentsAsync_TenantRole_ReturnsPayments()
    {
        var tenantId = Guid.NewGuid();
        var leaseId = Guid.NewGuid();
        var payment = new Payment(
            leaseId: leaseId,
            tenantId: tenantId,
            amount: new Money(2400m, "USD"),
            dueDate: DateTime.UtcNow.AddDays(-5),
            period: "2026-12"
        );
        payment.MarkAsPaid("txn_123", "Credit Card");

        _repoMock.Setup(r => r.GetByTenantIdAsync(tenantId)).ReturnsAsync(new[] { payment });

        var result = await _service.GetMyPaymentsAsync(tenantId, "Tenant");

        var payments = result.ToList();
        Assert.Single(payments);
        var dto = payments[0];
        Assert.Equal(tenantId, dto.TenantId);
        Assert.Equal(leaseId, dto.LeaseId);
        Assert.Equal(2400m, dto.Amount);
        Assert.Equal("Paid", dto.Status);
    }

    [Fact]
    public async Task GetMyPaymentsAsync_AdminRole_ReturnsPayments()
    {
        var tenantId = Guid.NewGuid();
        _repoMock.Setup(r => r.GetByTenantIdAsync(tenantId)).ReturnsAsync([]);

        var result = await _service.GetMyPaymentsAsync(tenantId, "Admin");

        Assert.Empty(result);
    }

    [Fact]
    public async Task GetMyPaymentsAsync_LandlordRole_ThrowsUnauthorized()
    {
        var tenantId = Guid.NewGuid();

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.GetMyPaymentsAsync(tenantId, "Landlord")
        );
    }

    [Fact]
    public async Task GetMyPaymentsAsync_AgentRole_ThrowsUnauthorized()
    {
        var tenantId = Guid.NewGuid();

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.GetMyPaymentsAsync(tenantId, "Agent")
        );
    }

    [Fact]
    public async Task GetMyPaymentsAsync_InvalidRole_ThrowsUnauthorized()
    {
        var tenantId = Guid.NewGuid();

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.GetMyPaymentsAsync(tenantId, "InvalidRole")
        );
    }

    [Fact]
    public async Task GetMyPaymentsAsync_MultiplePayments_ReturnsAll()
    {
        var tenantId = Guid.NewGuid();
        var leaseId1 = Guid.NewGuid();
        var leaseId2 = Guid.NewGuid();

        var payments = new[]
        {
            new Payment(
                leaseId1,
                tenantId,
                new Money(2400m, "USD"),
                DateTime.UtcNow.AddDays(-10),
                "2026-11"
            ),
            new Payment(
                leaseId2,
                tenantId,
                new Money(2400m, "USD"),
                DateTime.UtcNow.AddDays(5),
                "2026-12"
            ),
        };
        payments[0].MarkAsPaid("txn_001", "Bank Transfer");
        payments[1].MarkAsFailed("Insufficient funds");

        _repoMock.Setup(r => r.GetByTenantIdAsync(tenantId)).ReturnsAsync(payments);

        var result = await _service.GetMyPaymentsAsync(tenantId, "Tenant");

        var paymentDtos = result.ToList();
        Assert.Equal(2, paymentDtos.Count);

        var paid = paymentDtos.First(p => p.Period == "2026-11");
        Assert.Equal("Paid", paid.Status);

        var failed = paymentDtos.First(p => p.Period == "2026-12");
        Assert.Equal("Failed", failed.Status);
    }

    [Fact]
    public async Task GetMyPaymentsAsync_EmptyRepository_ReturnsEmpty()
    {
        var tenantId = Guid.NewGuid();
        _repoMock.Setup(r => r.GetByTenantIdAsync(tenantId)).ReturnsAsync(Array.Empty<Payment>());

        var result = await _service.GetMyPaymentsAsync(tenantId, "Tenant");

        Assert.Empty(result);
    }
}
