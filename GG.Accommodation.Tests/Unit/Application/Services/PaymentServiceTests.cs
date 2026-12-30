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

public class PaymentServiceTests
{
    private readonly Mock<IPaymentRepository> _repoMock;
    private readonly AutoMapper.IMapper _mapper;
    private readonly PaymentService _service;

    public PaymentServiceTests()
    {
        _repoMock = new Mock<IPaymentRepository>();
        var config = new AutoMapper.MapperConfiguration(cfg =>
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
        // Arrange
        var tenantId = Guid.NewGuid();
        var leaseId = Guid.NewGuid();
        var payment = new Payment(
            leaseId,
            tenantId,
            new Money(2400m, "USD"),
            DateTime.UtcNow,
            "2026-12"
        );

        _repoMock.Setup(r => r.GetByTenantIdAsync(tenantId)).ReturnsAsync(new[] { payment });

        // Act
        var result = await _service.GetMyPaymentsAsync(tenantId, "Tenant");

        // Assert
        var dto = Assert.Single(result);
        Assert.Equal(tenantId, dto.TenantId);
        Assert.Equal("Pending", dto.Status);
    }

    [Fact]
    public async Task GetMyPaymentsAsync_AdminRole_ReturnsPayments()
    {
        // Arrange
        var tenantId = Guid.NewGuid();
        _repoMock.Setup(r => r.GetByTenantIdAsync(tenantId)).ReturnsAsync([]);

        // Act
        var result = await _service.GetMyPaymentsAsync(tenantId, "Admin");

        // Assert
        Assert.Empty(result);
    }

    [Fact]
    public async Task GetMyPaymentsAsync_LandlordRole_ThrowsUnauthorized()
    {
        // Arrange
        var tenantId = Guid.NewGuid();

        // Act & Assert
        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.GetMyPaymentsAsync(tenantId, "Landlord")
        );
    }
}
