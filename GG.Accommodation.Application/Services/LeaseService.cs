using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Services;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Domain.ValueObjects;
using GG.Accommodation.Application.Interfaces;

namespace GG.Accommodation.Application.Services;

// --- Lease service implementation ---
public class LeaseService : ILeaseService
{
    private readonly ILeaseRepository _leaseRepository;
    private readonly IPropertyRepository _propertyRepository;
    private readonly IMapper _mapper;
    private readonly IAuditService _auditService;
    private readonly ICurrentUser _currentUser;

    public LeaseService(
        ILeaseRepository leaseRepository,
        IPropertyRepository propertyRepository,
        IMapper mapper,
        IAuditService auditService,
        ICurrentUser currentUser
    )
    {
        _leaseRepository = leaseRepository;
        _propertyRepository = propertyRepository;
        _mapper = mapper;
        _auditService = auditService;
        _currentUser = currentUser;
    }

    // Returns all leases mapped to DTOs
    public async Task<IEnumerable<LeaseDto>> GetLeasesAsync()
    {
        var leases = await _leaseRepository.GetAllAsync();
        return leases.Select(_mapper.Map<LeaseDto>);
    }

    // Returns a single lease by ID mapped to DTO
    public async Task<LeaseDto?> GetLeaseByIdAsync(Guid id)
    {
        var lease = await _leaseRepository.GetByIdAsync(id);
        return lease == null ? null : _mapper.Map<LeaseDto>(lease);
    }

    // Creates a new lease (only landlords, agents, admins)
    public async Task<Guid> CreateLeaseAsync(
        CreateLeaseDto dto,
        Guid currentUserId,
        string currentUserRole
    )
    {
        // Only landlords, agents, and admins can create leases
        if (
            currentUserRole != nameof(Role.Landlord)
            && currentUserRole != nameof(Role.Agent)
            && currentUserRole != nameof(Role.Admin)
        )
            throw new UnauthorizedAccessException(
                "Only landlords, agents, and admins can create leases."
            );

        // Verify the property exists
        var property = await _propertyRepository.GetByIdAsync(dto.PropertyId);
        if (property == null)
            throw new KeyNotFoundException("Property not found.");

        // Ownership check: landlord must own the property, or be admin/agent
        if (
            currentUserRole != nameof(Role.Admin)
            && currentUserRole != nameof(Role.Agent)
            && property.LandlordId != currentUserId
        )
            throw new UnauthorizedAccessException(
                "You can only create leases for your own properties."
            );

        var lease = new Lease(
            propertyId: dto.PropertyId,
            tenantId: dto.TenantId,
            landlordId: dto.LandlordId,
            agentId: dto.AgentId,
            startDate: dto.StartDate,
            endDate: dto.EndDate,
            monthlyRent: new Money(dto.MonthlyRent.Amount, dto.MonthlyRent.Currency),
            securityDeposit: new Money(dto.SecurityDeposit.Amount, dto.SecurityDeposit.Currency)
        );

        await _leaseRepository.AddAsync(lease);
        return lease.Id;
    }

    // Updates a lease's terms (dates, rent, deposit). Admins, the lease's
    // landlord, or the assigned agent may edit.
    public async Task UpdateLeaseTermsAsync(
        Guid leaseId,
        UpdateLeaseDto dto,
        Guid currentUserId,
        string currentUserRole
    )
    {
        var lease = await _leaseRepository.GetByIdAsync(leaseId);
        if (lease == null)
            throw new KeyNotFoundException("Lease not found.");

        if (
            currentUserRole != nameof(Role.Admin)
            && lease.LandlordId != currentUserId
            && lease.AgentId != currentUserId
        )
            throw new UnauthorizedAccessException(
                "You can only update leases you own or are assigned to."
            );

        lease.UpdateTerms(
            dto.StartDate,
            dto.EndDate,
            new Money(dto.MonthlyRent.Amount, dto.MonthlyRent.Currency),
            new Money(dto.SecurityDeposit.Amount, dto.SecurityDeposit.Currency)
        );

        await _leaseRepository.UpdateAsync(lease);
        await LogAuditAsync("Lease", leaseId, "TermsUpdated", null);
    }

    public async Task<IEnumerable<LeaseDto>> GetMyLeasesAsync(
        Guid currentUserId,
        string currentUserRole
    )
    {
        // Landlords see leases for their properties; tenants see their own leases; admins see all
        var allLeases = await GetLeasesAsync();

        return currentUserRole switch
        {
            "Landlord" => allLeases.Where(l => l.LandlordId == currentUserId),
            "Tenant" => allLeases.Where(l => l.TenantId == currentUserId),
            "Agent" => allLeases.Where(l => l.AgentId == currentUserId),
            "Admin" => allLeases,
            _ => Enumerable.Empty<LeaseDto>(),
        };
    }

    public async Task<(IEnumerable<LeaseDto> Items, int TotalCount)> GetLeasesPagedAsync(
        string? status,
        string? search,
        int page,
        int pageSize,
        string? sort = null,
        string? dir = null
    )
    {
        var (items, total) = await _leaseRepository.GetFilteredAsync(
            status: status,
            search: search,
            page: page,
            pageSize: pageSize,
            sort: sort,
            dir: dir
        );
        return (items.Select(_mapper.Map<LeaseDto>), total);
    }

    public async Task<LeaseDto?> GetMyActiveLeaseAsync(Guid currentUserId, string currentUserRole)
    {
        var myLeases = await GetMyLeasesAsync(currentUserId, currentUserRole);
        return myLeases.FirstOrDefault(l =>
            string.Equals(l.Status, "Active", StringComparison.OrdinalIgnoreCase)
        );
    }

    public async Task<bool> ChangeLeaseStatusAsync(
        Guid leaseId,
        string status,
        Guid currentUserId,
        string currentUserRole
    )
    {
        // Admin-only for now. Landlord/agent could reasonably be allowed to
        // change status on leases they own — not wired in this commit.
        if (currentUserRole != "Admin")
            throw new UnauthorizedAccessException("Only admins can change lease status.");

        var lease = await _leaseRepository.GetByIdAsync(leaseId);
        if (lease == null)
            return false;

        // Lease.ChangeStatus validates + canonicalises the status (throws
        // ArgumentException on invalid input — the controller turns that
        // into 400).
        lease.ChangeStatus(status);
        await _leaseRepository.UpdateAsync(lease);
        await LogAuditAsync("Lease", leaseId, $"StatusChangedTo:{status}", null);
        return true;
    }

    private async Task LogAuditAsync(
        string entityType,
        Guid entityId,
        string action,
        string? details
    )
    {
        var userId = _currentUser.UserId;
        if (userId is not Guid uid)
            return;
        await _auditService.LogAsync(
            entityType,
            entityId,
            action,
            uid,
            _currentUser.Email ?? string.Empty,
            details
        );
    }
}
