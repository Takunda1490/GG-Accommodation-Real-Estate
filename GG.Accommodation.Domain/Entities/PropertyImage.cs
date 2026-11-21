namespace GG.Accommodation.Domain.Entities;

// --- Property image entity ---
// Represents a single image associated with a property, stored via ImageKit.
public class PropertyImage : AuditableEntity
{
    public Guid PropertyId { get; protected set; }
    public string ImageUrl { get; protected set; } = string.Empty;
    public string ImageKitFileId { get; protected set; } = string.Empty;
    public int SortOrder { get; protected set; }
    public bool IsPrimary { get; protected set; }

    protected PropertyImage() { }

    public PropertyImage(Guid propertyId, string imageUrl, string imageKitFileId, int sortOrder = 0, bool isPrimary = false)
    {
        PropertyId = propertyId;
        ImageUrl = imageUrl;
        ImageKitFileId = imageKitFileId;
        SortOrder = sortOrder;
        IsPrimary = isPrimary;
    }

    // Updates the sort order of the image
    public void UpdateSortOrder(int sortOrder)
    {
        SortOrder = sortOrder;
        UpdateTimestamp();
    }

    // Sets whether this image is the primary image for the property
    public void SetPrimary(bool isPrimary)
    {
        IsPrimary = isPrimary;
        UpdateTimestamp();
    }
}
