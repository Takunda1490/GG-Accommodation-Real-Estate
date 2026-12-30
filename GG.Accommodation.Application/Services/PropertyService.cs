using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Application.Services;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Domain.ValueObjects;

namespace GG.Accommodation.Application.Services;

// --- Property service implementation ---
public class PropertyService : IPropertyService
{
    private readonly IPropertyRepository _propertyRepository;
    private readonly IMapper _mapper;
    private readonly IUserRepository _userRepository;
    private readonly GG.Accommodation.Application.Interfaces.IEmailService _emailService;
    private readonly IImageService _imageService;
    private readonly IListingAccessRepository _listingAccessRepository;
    private readonly IAuditService _auditService;
    private readonly ICurrentUser _currentUser;

    public PropertyService(
        IPropertyRepository propertyRepository,
        IMapper mapper,
        IUserRepository userRepository,
        GG.Accommodation.Application.Interfaces.IEmailService emailService,
        IImageService imageService,
        IListingAccessRepository listingAccessRepository,
        IAuditService auditService,
        ICurrentUser currentUser
    )
    {
        _propertyRepository = propertyRepository;
        _mapper = mapper;
        _userRepository = userRepository;
        _emailService = emailService;
        _imageService = imageService;
        _listingAccessRepository = listingAccessRepository;
        _auditService = auditService;
        _currentUser = currentUser;
    }

    // Returns all properties with optional filtering applied
    public async Task<IEnumerable<PropertyDto>> GetPropertiesAsync(
        PropertyFilterDto filter,
        Guid? currentUserId = null
    )
    {
        var properties = await _propertyRepository.GetAllAsync();

        // Apply filters
        if (filter.ListingType.HasValue)
            properties = properties.Where(p => p.ListingType == filter.ListingType.Value);
        if (!string.IsNullOrEmpty(filter.Status))
            properties = properties.Where(p => p.Status.ToString() == filter.Status);
        if (filter.LandlordId.HasValue)
            properties = properties.Where(p => p.LandlordId == filter.LandlordId.Value);
        if (filter.AgentId.HasValue)
            properties = properties.Where(p => p.AgentId == filter.AgentId.Value);
        if (!string.IsNullOrEmpty(filter.Location))
            properties = properties.Where(p =>
                p.Address.City.Contains(filter.Location, StringComparison.OrdinalIgnoreCase)
                || p.Address.State.Contains(filter.Location, StringComparison.OrdinalIgnoreCase)
            );
        if (!string.IsNullOrEmpty(filter.Search))
            properties = properties.Where(p =>
                p.Title.Contains(filter.Search, StringComparison.OrdinalIgnoreCase)
                || (
                    p.Description != null
                    && p.Description.Contains(filter.Search, StringComparison.OrdinalIgnoreCase)
                )
            );
        if (filter.MinPrice.HasValue)
            properties = properties.Where(p => p.Price.Amount >= filter.MinPrice.Value);
        if (filter.MaxPrice.HasValue)
            properties = properties.Where(p => p.Price.Amount <= filter.MaxPrice.Value);

        var list = properties.ToList();
        var accessible = await GetAccessibleIdsAsync(list, currentUserId);
        return list.Select(p =>
            p.IsPaywalled && !accessible.Contains(p.Id)
                ? PropertyDtoRedaction.Redact(_mapper.Map<PropertyDto>(p))
                : _mapper.Map<PropertyDto>(p));
    }

    // Returns a single property by ID mapped to DTO
    public async Task<(IEnumerable<PropertyDto> Items, int TotalCount)> GetPropertiesPagedAsync(
        ListingType? listingType,
        string? status,
        Guid? landlordId,
        Guid? agentId,
        decimal? minPrice,
        decimal? maxPrice,
        string? location,
        string? search,
        int page,
        int pageSize,
        Guid? currentUserId = null
    )
    {
        var (items, total) = await _propertyRepository.GetFilteredAsync(
            listingType: listingType,
            status: status,
            landlordId: landlordId,
            agentId: agentId,
            minPrice: minPrice,
            maxPrice: maxPrice,
            location: location,
            search: search,
            page: page,
            pageSize: pageSize
        );
        var list = items.ToList();
        var accessible = await GetAccessibleIdsAsync(list, currentUserId);
        var dtos = list.Select(p =>
            p.IsPaywalled && !accessible.Contains(p.Id)
                ? PropertyDtoRedaction.Redact(_mapper.Map<PropertyDto>(p))
                : _mapper.Map<PropertyDto>(p));
        return (dtos, total);
    }

    public async Task<PropertyDto?> GetPropertyByIdAsync(Guid id)
    {
        var property = await _propertyRepository.GetByIdAsync(id);
        return property == null ? null : _mapper.Map<PropertyDto>(property);
    }

    // Creates a new rental property (only landlords, agents, admins)
    public async Task<Guid> CreateRentalPropertyAsync(
        CreateRentalPropertyDto dto,
        Guid currentUserId,
        string currentUserRole
    )
    {
        // Role check: only landlords and agents can create properties
        if (
            currentUserRole != nameof(Role.Landlord)
            && currentUserRole != nameof(Role.Agent)
            && currentUserRole != nameof(Role.Admin)
        )
            throw new UnauthorizedAccessException(
                "Only landlords, agents, and admins can create properties."
            );

        var property = new RentalProperty(
            title: dto.Title,
            description: dto.Description,
            address: new Address(
                dto.Address.Street,
                dto.Address.City,
                dto.Address.State,
                dto.Address.ZipCode
            ),
            price: new Money(dto.Price.Amount, dto.Price.Currency),
            landlordId: dto.LandlordId,
            agentId: dto.AgentId,
            bedrooms: dto.Bedrooms,
            bathrooms: dto.Bathrooms,
            squareFeet: dto.SquareFeet,
            monthlyRent: dto.MonthlyRent,
            securityDeposit: dto.SecurityDeposit
        );

        await _propertyRepository.AddAsync(property);
        return property.Id;
    }

    // Creates a new sales property (only landlords, agents, admins)
    public async Task<Guid> CreateSalesPropertyAsync(
        CreateSalesPropertyDto dto,
        Guid currentUserId,
        string currentUserRole
    )
    {
        if (
            currentUserRole != nameof(Role.Landlord)
            && currentUserRole != nameof(Role.Agent)
            && currentUserRole != nameof(Role.Admin)
        )
            throw new UnauthorizedAccessException(
                "Only landlords, agents, and admins can create properties."
            );

        var property = new SalesProperty(
            title: dto.Title,
            description: dto.Description,
            address: new Address(
                dto.Address.Street,
                dto.Address.City,
                dto.Address.State,
                dto.Address.ZipCode
            ),
            price: new Money(dto.Price.Amount, dto.Price.Currency),
            landlordId: dto.LandlordId,
            agentId: dto.AgentId,
            bedrooms: dto.Bedrooms,
            bathrooms: dto.Bathrooms,
            squareFeet: dto.SquareFeet,
            listPrice: dto.ListPrice
        );

        await _propertyRepository.AddAsync(property);
        return property.Id;
    }

    // Updates an existing property (only owner, assigned agent, or admin)
    public async Task UpdatePropertyAsync(
        Guid id,
        UpdatePropertyDto dto,
        Guid currentUserId,
        string currentUserRole
    )
    {
        var property = await _propertyRepository.GetByIdAsync(id);
        if (property == null)
            throw new KeyNotFoundException("Property not found.");

        // Ownership check
        if (
            currentUserRole != nameof(Role.Admin)
            && property.LandlordId != currentUserId
            && property.AgentId != currentUserId
        )
            throw new UnauthorizedAccessException(
                "You can only update properties you own or are assigned to."
            );

        property.UpdateDetails(
            dto.Title,
            dto.Description,
            new Address(
                dto.Address.Street,
                dto.Address.City,
                dto.Address.State,
                dto.Address.ZipCode
            ),
            new Money(dto.Price.Amount, dto.Price.Currency),
            dto.Bedrooms,
            dto.Bathrooms,
            dto.SquareFeet
        );

        // Apply paywall changes
        property.SetPaywall(dto.IsPaywalled, dto.AccessFee);

        // Dispatch to subclass-specific field updates — UpdateDetails only
        // touches base Property fields. Without this, sales ListPrice and
        // rental MonthlyRent/SecurityDeposit could never be changed via PUT.
        if (property is RentalProperty rental)
        {
            rental.UpdateRentalTerms(dto.MonthlyRent, dto.SecurityDeposit);
        }
        else if (property is SalesProperty sales)
        {
            sales.UpdateListPrice(dto.ListPrice);
        }

        await _propertyRepository.UpdateAsync(property);
    }

    // Deletes a property (soft delete) (only owner, assigned agent, or admin)
    public async Task DeletePropertyAsync(Guid id, Guid currentUserId, string currentUserRole)
    {
        var property = await _propertyRepository.GetByIdAsync(id);
        if (property == null)
            throw new KeyNotFoundException("Property not found.");

        if (
            currentUserRole != nameof(Role.Admin)
            && property.LandlordId != currentUserId
            && property.AgentId != currentUserId
        )
            throw new UnauthorizedAccessException(
                "You can only delete properties you own or are assigned to."
            );

        await _propertyRepository.DeleteAsync(id);
        await LogAuditAsync("Property", id, "Deleted", null);
    }

    public async Task ChangeStatusAsync(
        Guid id,
        PropertyStatus newStatus,
        Guid currentUserId,
        string currentUserRole
    )
    {
        var property = await _propertyRepository.GetByIdAsync(id);
        if (property == null)
            throw new KeyNotFoundException("Property not found.");

        // Ownership check — same rule as UpdatePropertyAsync
        if (
            currentUserRole != nameof(Role.Admin)
            && property.LandlordId != currentUserId
            && property.AgentId != currentUserId
        )
            throw new UnauthorizedAccessException(
                "You can only change status on properties you own or are assigned to."
            );

        property.ChangeStatus(newStatus);
        await _propertyRepository.UpdateAsync(property);
        await LogAuditAsync("Property", id, $"StatusChangedTo:{newStatus}", null);
    }

    // Adds an image to a property (only owner, assigned agent, or admin)
    public async Task AddImageAsync(
        Guid propertyId,
        string imageUrl,
        string imageKitFileId,
        Guid currentUserId,
        string currentUserRole
    )
    {
        var property = await _propertyRepository.GetByIdAsync(propertyId);
        if (property == null)
            throw new KeyNotFoundException("Property not found.");

        if (
            currentUserRole != nameof(Role.Admin)
            && property.LandlordId != currentUserId
            && property.AgentId != currentUserId
        )
            throw new UnauthorizedAccessException(
                "You can only add images to properties you own or are assigned to."
            );

        // Determine sort order (next available)
        var sortOrder = property.Images.Count > 0 ? property.Images.Max(i => i.SortOrder) + 1 : 0;
        // First image is primary
        var isPrimary = property.Images.Count == 0;

        property.AddImage(imageUrl, imageKitFileId, sortOrder, isPrimary);
        await _propertyRepository.UpdateAsync(property);
    }

    // Removes an image from a property (only owner, assigned agent, or admin)
    public async Task RemoveImageAsync(
        Guid propertyId,
        Guid imageId,
        Guid currentUserId,
        string currentUserRole
    )
    {
        var property = await _propertyRepository.GetByIdAsync(propertyId);
        if (property == null)
            throw new KeyNotFoundException("Property not found.");

        if (
            currentUserRole != nameof(Role.Admin)
            && property.LandlordId != currentUserId
            && property.AgentId != currentUserId
        )
            throw new UnauthorizedAccessException(
                "You can only remove images from properties you own or are assigned to."
            );

        var image = property.Images.FirstOrDefault(i => i.Id == imageId);
        property.RemoveImage(imageId);
        await _propertyRepository.UpdateAsync(property);
        if (image != null)
            await _imageService.DeleteImageAsync(image.ImageUrl);
    }

    public async Task<IEnumerable<PropertyDto>> GetMyPropertiesAsync(
        Guid currentUserId,
        string currentUserRole
    )
    {
        // Only landlords and agents can see their own properties
        if (
            currentUserRole != "Landlord"
            && currentUserRole != "Agent"
            && currentUserRole != "Admin"
        )
            throw new UnauthorizedAccessException(
                "Only landlords and agents can view owned properties"
            );

        var filter = new PropertyFilterDto(
            ListingType: null,
            Status: null,
            LandlordId: currentUserRole == "Admin" ? null : currentUserId,
            AgentId: currentUserRole == "Agent" ? currentUserId : null,
            MinBedrooms: null,
            MinPrice: null,
            MaxPrice: null,
            Location: null,
            Search: null
        );

        return await GetPropertiesAsync(filter, currentUserId);
    }

    // Contact agent — sends an inquiry email to the property's agent (or
    // landlord if no agent assigned).
    public async Task ContactAgentAsync(Guid propertyId, ContactAgentDto dto)
    {
        if (
            string.IsNullOrWhiteSpace(dto.Name)
            || string.IsNullOrWhiteSpace(dto.Email)
            || string.IsNullOrWhiteSpace(dto.Message)
        )
            throw new ArgumentException("Name, Email, and Message are required.");

        var property = await _propertyRepository.GetByIdAsync(propertyId);
        if (property == null)
            throw new KeyNotFoundException("Property not found.");

        // Determine recipient — agent if assigned, else landlord
        var recipientId = property.AgentId ?? property.LandlordId;
        if (recipientId == Guid.Empty)
            throw new KeyNotFoundException("Property has no agent or landlord contact.");

        var recipient = await _userRepository.GetByIdAsync(recipientId);
        if (recipient == null)
            throw new KeyNotFoundException("Property contact not found.");

        var subject = $"New inquiry about '{property.Title}'";
        var htmlBody = $"""
            <h2 style="color: #1a1824;">New Inquiry</h2>
            <p>You've received a new inquiry about your property <strong>{property.Title}</strong>.</p>
            <table style="border-collapse: collapse; margin: 16px 0;">
              <tr><td style="padding: 8px 16px 8px 0; color: #5a595c;">From:</td><td><strong>{dto.Name}</strong></td></tr>
              <tr><td style="padding: 8px 16px 8px 0; color: #5a595c;">Email:</td><td><a href="mailto:{dto.Email}">{dto.Email}</a></td></tr>
            </table>
            <div style="background: #f5f4f0; padding: 16px; border-radius: 8px; margin: 16px 0;">
              <p style="margin: 0; white-space: pre-wrap;">{dto.Message}</p>
            </div>
            <p style="color: #5a595c; font-size: 14px;">Reply directly to <a href="mailto:{dto.Email}">{dto.Email}</a></p>
            """;
        var textBody = $"""
            New inquiry about {property.Title}

            From: {dto.Name} <{dto.Email}>
            Message: {dto.Message}

            Reply directly to {dto.Email}.
            """;

        // Best-effort — if send fails, log via the email service impl (returns false).
        // No exception — the user sees success either way (contact form UX).
        await _emailService.SendEmailAsync(
            recipient.Email,
            recipient.FullName,
            subject,
            htmlBody,
            textBody
        );
    }

    public async Task SetPrimaryImageAsync(
        Guid propertyId,
        Guid imageId,
        Guid currentUserId,
        string currentUserRole
    )
    {
        var property = await _propertyRepository.GetByIdAsync(propertyId);
        if (property == null)
            throw new KeyNotFoundException("Property not found.");

        if (
            currentUserRole != nameof(Role.Admin)
            && property.LandlordId != currentUserId
            && property.AgentId != currentUserId
        )
            throw new UnauthorizedAccessException(
                "You can only set primary images on properties you own or are assigned to."
            );

        var target = property.Images.FirstOrDefault(i => i.Id == imageId);
        if (target == null)
            throw new KeyNotFoundException("Image not found.");

        // Clear existing primary, then set the new one.
        foreach (var img in property.Images)
            if (img.IsPrimary)
                img.SetPrimary(false);
        target.SetPrimary(true);

        await _propertyRepository.UpdateAsync(property);
    }

    private async Task LogAuditAsync(string entityType, Guid entityId, string action, string? details)
    {
        var userId = _currentUser.UserId;
        if (userId is not Guid uid) return;
        await _auditService.LogAsync(
            entityType,
            entityId,
            action,
            uid,
            _currentUser.Email ?? string.Empty,
            details
        );
    }

    private async Task<HashSet<Guid>> GetAccessibleIdsAsync(List<Property> props, Guid? userId)
    {
        var set = new HashSet<Guid>();
        if (userId is not Guid uid)
            return set; // anonymous → none
        var ids = props.Select(p => p.Id).ToList();
        var owned = props.Where(p => p.LandlordId == uid || p.AgentId == uid).Select(p => p.Id);
        foreach (var id in owned)
            set.Add(id); // owner sees full
        var completed = await _listingAccessRepository.GetCompletedByUserAndPropertiesAsync(
            uid,
            ids
        );
        foreach (var id in completed)
            set.Add(id);
        return set;
    }
}
