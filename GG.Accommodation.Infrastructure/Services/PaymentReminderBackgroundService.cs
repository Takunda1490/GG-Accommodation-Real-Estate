using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Domain.Notifications;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace GG.Accommodation.Infrastructure.Services;

public class PaymentReminderBackgroundService : BackgroundService
{
    private const int ReminderWithinDays = 3;
    private const int ExpiryWithinDays = 30;
    private const string PortalUrl = "/tenant/payments";

    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<PaymentReminderBackgroundService> _logger;
    private readonly GG.Accommodation.Application.Interfaces.IEmailService _emailService;

    public PaymentReminderBackgroundService(
        IServiceScopeFactory scopeFactory,
        ILogger<PaymentReminderBackgroundService> logger,
        GG.Accommodation.Application.Interfaces.IEmailService emailService
    )
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
        _emailService = emailService;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Run immediately on startup, then once per 24h.
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await RunRemindersAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Payment reminder cycle failed.");
            }

            await Task.Delay(TimeSpan.FromHours(24), stoppingToken);
        }
    }

    private async Task RunRemindersAsync(CancellationToken ct)
    {
        using var scope = _scopeFactory.CreateScope();
        var payments = scope.ServiceProvider.GetRequiredService<IPaymentRepository>();
        var leases = scope.ServiceProvider.GetRequiredService<ILeaseRepository>();
        var users = scope.ServiceProvider.GetRequiredService<IUserRepository>();

        var overdue = 0;
        var reminders = 0;
        var expiry = 0;

        // 1) Mark past-due Pending payments as Overdue.
        foreach (var payment in await payments.GetOverduePaymentsAsync(DateTime.UtcNow))
        {
            payment.MarkAsOverdue();
            payments.Update(payment); // sync Update (saves)
            overdue++;
        }

        // 2) Reminder emails for Pending dues due in the next N days.
        foreach (var payment in await payments.GetUpcomingPaymentsAsync(ReminderWithinDays))
        {
            var tenant = await users.GetByIdAsync(payment.TenantId);
            if (tenant == null || string.IsNullOrWhiteSpace(tenant.Email))
                continue;

            var lease = await leases.GetByIdAsync(payment.LeaseId);
            var propertyTitle = lease?.Property?.Title ?? "your property";
            var reminderTemplate = new PaymentReminderEmail(
                tenant.FullName,
                propertyTitle,
                payment.Amount.Amount,
                "USD",
                payment.DueDate.ToString("yyyy-MM-dd"),
                PortalUrl
            );

            await _emailService.SendEmailAsync(
                tenant.Email,
                tenant.FullName,
                reminderTemplate.Subject,
                reminderTemplate.HtmlBody,
                reminderTemplate.TextBody
            );
            reminders++;
        }

        // 3) Lease expiry notices for Active leases ending within 30 days.
        foreach (var lease in await leases.GetExpiringAsync(ExpiryWithinDays))
        {
            var leaseTenant = lease.Tenant ?? await users.GetByIdAsync(lease.TenantId);
            if (leaseTenant == null || string.IsNullOrWhiteSpace(leaseTenant.Email))
                continue;

            var days = (int)Math.Max(0, (lease.EndDate - DateTime.UtcNow).TotalDays);
            var expiryTemplate = new ExpiryNoticeEmail(
                leaseTenant.FullName,
                lease.Property?.Title ?? "your property",
                lease.EndDate.ToString("yyyy-MM-dd"),
                days,
                PortalUrl
            );

            await _emailService.SendEmailAsync(
                leaseTenant.Email,
                leaseTenant.FullName,
                expiryTemplate.Subject,
                expiryTemplate.HtmlBody,
                expiryTemplate.TextBody
            );
            expiry++;
        }

        _logger.LogInformation(
            "Payment reminder cycle complete: {Overdue} marked overdue, {Reminders} reminders sent, {Expiry} lease-expiry notices sent.",
            overdue,
            reminders,
            expiry
        );
    }
}
