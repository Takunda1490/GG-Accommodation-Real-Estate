using System.Security.Claims;
using GG.Accommodation.Application.Interfaces;
using Microsoft.AspNetCore.Http;

namespace GG.Accommodation.API.Services;

// --- HttpContext-backed current user ---
// Reads the acting user's id/email from the Supabase JWT claims. Returns null id
// for unauthenticated/background contexts so callers can skip auditing safely.
public sealed class HttpContextCurrentUser : ICurrentUser
{
    private readonly IHttpContextAccessor _accessor;

    public HttpContextCurrentUser(IHttpContextAccessor accessor)
    {
        _accessor = accessor;
    }

    public Guid? UserId
    {
        get
        {
            var user = _accessor.HttpContext?.User;
            var raw =
                user?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? user?.FindFirst("sub")?.Value
                ?? user?.FindFirst("userId")?.Value;
            return raw is { Length: > 0 } s && Guid.TryParse(s, out var g) ? g : null;
        }
    }

    public string? Email
    {
        get
        {
            var user = _accessor.HttpContext?.User;
            return user?.FindFirst(ClaimTypes.Email)?.Value
                ?? user?.FindFirst("email")?.Value;
        }
    }
}