using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Interfaces;

namespace GG.Accommodation.Application.Interfaces;

// --- Listing access service interface ---
// Business logic for pay-to-view property listing access.
public interface IListingAccessService
{
    // Checks whether the current user has access to a paywalled property
    Task<PropertyAccessCheckDto> CheckAccessAsync(Guid currentUserId, Guid propertyId);

    // Initiates a Paynow payment for listing access and returns the redirect URL
    Task<PurchaseListingAccessResponseDto> InitiatePurchaseAsync(
        Guid currentUserId,
        Guid propertyId,
        string email,
        string phone,
        string returnUrl,
        string resultUrl,
        string description = "Property listing access");

    // Confirms access after a successful Paynow callback (result URL)
    Task ConfirmPurchaseAsync(string paynowReference, bool isPaid);

    // Returns all access records for a property (owner/admin only)
    Task<IEnumerable<ListingAccessDto>> GetAccessByPropertyAsync(Guid propertyId);

    // Returns all access records for a user
    Task<IEnumerable<ListingAccessDto>> GetAccessByUserAsync(Guid userId);
}
