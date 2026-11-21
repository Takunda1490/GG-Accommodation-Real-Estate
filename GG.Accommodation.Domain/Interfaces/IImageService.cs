namespace GG.Accommodation.Domain.Interfaces;

// --- Image service interface ---
// Defines the contract for uploading, deleting, and retrieving images (ImageKit integration).
public interface IImageService
{
    Task<string> UploadImageAsync(Stream imageStream, string fileName, string contentType);
    Task DeleteImageAsync(string imageUrl);
    Task<string> GetImageUrlAsync(string imageId);
}
