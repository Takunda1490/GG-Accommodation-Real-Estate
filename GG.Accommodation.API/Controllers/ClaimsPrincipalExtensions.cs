using System.Security.Claims;
using System.Text.Json;

namespace GG.Accommodation.API.Controllers;

// --- JWT claim helpers ---
// Supabase access tokens carry role="authenticated" plus the application role in
// app_metadata.app_role. Program.cs mirrors that value into an "app_role" claim;
// these helpers read it consistently across controllers.
public static class ClaimsPrincipalExtensions
{
    public static Guid GetUserId(this ClaimsPrincipal user)
    {
        var userIdClaim =
            user.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? user.FindFirst("sub")?.Value
            ?? user.FindFirst("userId")?.Value;

        if (string.IsNullOrWhiteSpace(userIdClaim))
            throw new UnauthorizedAccessException("Missing subject claim.");

        return Guid.Parse(userIdClaim);
    }

    public static string GetAppRole(this ClaimsPrincipal user)
    {
        var direct = user.FindFirst("app_role")?.Value;
        if (!string.IsNullOrWhiteSpace(direct))
            return direct;

        var appMetadata = user.FindFirst("app_metadata")?.Value;
        if (!string.IsNullOrWhiteSpace(appMetadata) && appMetadata.TrimStart().StartsWith("{"))
        {
            try
            {
                using var doc = JsonDocument.Parse(appMetadata);
                if (
                    doc.RootElement.TryGetProperty("app_role", out var roleElement)
                    && roleElement.GetString() is { Length: > 0 } mapped
                )
                {
                    return mapped;
                }
            }
            catch (JsonException)
            {
                // Ignore malformed app_metadata and fall through.
            }
        }

        var role =
            user.FindFirst(ClaimTypes.Role)?.Value
            ?? user.FindFirst("role")?.Value
            ?? string.Empty;

        // Supabase's own role claim is not an application role.
        if (
            string.Equals(role, "authenticated", StringComparison.OrdinalIgnoreCase)
            || string.Equals(role, "anon", StringComparison.OrdinalIgnoreCase)
            || string.Equals(role, "service_role", StringComparison.OrdinalIgnoreCase)
        )
        {
            return string.Empty;
        }

        return role;
    }
}
