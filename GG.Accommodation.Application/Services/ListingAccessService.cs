using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Domain.ValueObjects;

namespace GG.Accommodation.Application.Services;

// --- Listing access service implementation ---
// Business logic for pay-to-view property listing access via Paynow (Zimbabwe).
public class ListingAccessService : IListingAccessService
{
    private readonly IListingAccessRepository _listingAccessRepository;
    private readonly IPropertyRepository _propertyRepository;
    private readonly IPaynowService _paynowService;
    private readonly IMapper _mapper;

    public ListingAccessService(
        IListingAccessRepository listingAccessRepository,
        IPropertyRepository propertyRepository,
        IPaynowService paynowService,
        IMapper mapper)
    {
        _listingAccessRepository = listingAccessRepository;
        _propertyRepository = propertyRepository;
        _paynowService = paynowService;
        _mapper = mapper;
    }

    public async Task<PropertyAccessCheckDto> CheckAccessAsync(Guid currentUserId, Guid propertyId)
    {
        var property = await _propertyRepository.GetByIdAsync(propertyId);
        if (property == null)
            throw new KeyNotFoundException("Property not found.");

        var hasAccess = !property.IsPaywalled ||
            await _listingAccessRepository.HasAccessAsync(currentUserId, propertyId);

        return new PropertyAccessCheckDto(
            PropertyId: propertyId,
            IsPaywalled: property.IsPaywalled,
            AccessFee: property.AccessFee,
            Currency: "USD",
            HasAccess: hasAccess
        );
    }

    public async Task<PurchaseListingAccessResponseDto> InitiatePurchaseAsync(
        Guid currentUserId,
        Guid propertyId,
        string email,
        string phone,
        string returnUrl,
        string resultUrl,
        string description = "Property listing access")
    {
        var property = await _propertyRepository.GetByIdAsync(propertyId);
        if (property == null)
            throw new KeyNotFoundException("Property not found.");

        if (!property.IsPaywalled)
            throw new InvalidOperationException("This property is not paywalled.");

        var existingAccess = await _listingAccessRepository.HasAccessAsync(currentUserId, propertyId);
        if (existingAccess)
            throw new InvalidOperationException("You already have access to this property.");

        var pending = await _listingAccessRepository.GetByUserAndPropertyAsync(currentUserId, propertyId);
        if (pending != null && pending.Status == Domain.Entities.ListingAccessStatus.Pending)
            throw new InvalidOperationException("A purchase is already in progress for this property.");

        // Initiate payment with Paynow
        var reference = $"ACC-{currentUserId:N}-{propertyId:N}";
        var init = await _paynowService.InitiatePaymentAsync(
            reference: reference,
            amount: property.AccessFee,
            email: email,
            phone: phone,
            returnUrl: returnUrl,
            resultUrl: resultUrl,
            description: $"Access to property listing: {property.Title}"
        );

        if (!init.Success)
        {
            return new PurchaseListingAccessResponseDto(
                PaynowReference: string.Empty,
                RedirectUrl: string.Empty,
                Success: false,
                Error: init.Error
            );
        }

        // Create a pending access record with the Paynow reference
        var access = new ListingAccess(
            userId: currentUserId,
            propertyId: propertyId,
            amountPaid: new Money(property.AccessFee, "USD"),
            paynowReference: init.PaynowReference,
            paymentMethod: null
        );

        await _listingAccessRepository.AddAsync(access);

        return new PurchaseListingAccessResponseDto(
            PaynowReference: init.PaynowReference,
            RedirectUrl: init.RedirectUrl,
            Success: true
        );
    }

    public async Task ConfirmPurchaseAsync(string paynowReference, bool isPaid)
    {
        var access = await _listingAccessRepository.GetByPaynowReferenceAsync(paynowReference);
        if (access == null)
            return;

        if (isPaid)
            access.MarkAsCompleted();
        else
            access.MarkAsFailed();

        await _listingAccessRepository.UpdateAsync(access);
    }

    public async Task<IEnumerable<ListingAccessDto>> GetAccessByPropertyAsync(Guid propertyId)
    {
        var accesses = await _listingAccessRepository.GetByPropertyAsync(propertyId);
        return _mapper.Map<IEnumerable<ListingAccessDto>>(accesses);
    }

    public async Task<IEnumerable<ListingAccessDto>> GetAccessByUserAsync(Guid userId)
    {
        var accesses = await _listingAccessRepository.GetByUserAsync(userId);
        return _mapper.Map<IEnumerable<ListingAccessDto>>(accesses);
    }
}
