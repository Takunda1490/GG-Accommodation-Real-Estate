using AutoMapper;
using GG.Accommodation.Application.DTOs;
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

    public PropertyService(IPropertyRepository propertyRepository, IMapper mapper)
    {
        _propertyRepository = propertyRepository;
        _mapper = mapper;
    }

    // Returns all properties with optional filtering applied
    public async Task<IEnumerable<PropertyDto>> GetPropertiesAsync(PropertyFilterDto filter)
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

        return properties.Select(_mapper.Map<PropertyDto>);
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
        int pageSize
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
        return (items.Select(_mapper.Map<PropertyDto>), total);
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

        property.RemoveImage(imageId);
        await _propertyRepository.UpdateAsync(property);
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

        return await GetPropertiesAsync(filter);
    }
}
