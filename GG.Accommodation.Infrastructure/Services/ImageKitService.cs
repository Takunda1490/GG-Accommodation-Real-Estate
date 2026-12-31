using System.IO;
using System.Threading.Tasks;
using GG.Accommodation.Domain.Interfaces;
using Imagekit;
using Imagekit.Core;
using Imagekit.Models.Files;
using Microsoft.Extensions.Configuration;

namespace GG.Accommodation.Infrastructure.Services;

// --- Image service implementation using ImageKit ---
// Handles uploading, deleting, and retrieving property images.
public class ImageKitService : IImageService
{
    private readonly ImageKitClient _client;
    private readonly string _urlEndpoint;

    public ImageKitService(IConfiguration configuration)
    {
        var publicKey = configuration["ImageKit:PublicKey"];
        var privateKey = configuration["ImageKit:PrivateKey"];
        _urlEndpoint = configuration["ImageKit:UrlEndpoint"]!;

        if (
            string.IsNullOrEmpty(publicKey)
            || string.IsNullOrEmpty(privateKey)
            || string.IsNullOrEmpty(_urlEndpoint)
        )
        {
            throw new InvalidOperationException(
                "ImageKit credentials not configured in User Secrets."
            );
        }

        var options = new ClientOptions { PrivateKey = privateKey, Password = publicKey };
        _client = new ImageKitClient(options);
    }

    // Uploads an image stream to ImageKit and returns the public URL
    public async Task<string> UploadImageAsync(
        Stream imageStream,
        string fileName,
        string contentType
    )
    {
        using var memoryStream = new MemoryStream();
        await imageStream.CopyToAsync(memoryStream);
        var fileBytes = memoryStream.ToArray();

        var uploadParams = new FileUploadParams
        {
            File = fileBytes,
            FileName = fileName,
            UseUniqueFileName = true,
            Folder = "/properties",
        };

        var response = await _client.Files.Upload(uploadParams);
        return response.Url
            ?? throw new InvalidOperationException("ImageKit did not return a URL.");
    }

    // Deletes an image from ImageKit by extracting the file ID from the URL
    public async Task DeleteImageAsync(string imageUrl)
    {
        var uri = new Uri(imageUrl);
        var path = uri.AbsolutePath.TrimStart('/');
        var fileName = path.Split('/').LastOrDefault();

        if (!string.IsNullOrEmpty(fileName))
        {
            await _client.Files.Delete(fileName);
        }
    }

    // Builds the full image URL from the ImageKit URL endpoint and image ID
    public async Task<string> GetImageUrlAsync(string imageId)
    {
        return await Task.FromResult($"{_urlEndpoint.TrimEnd('/')}/{imageId}");
    }
}
