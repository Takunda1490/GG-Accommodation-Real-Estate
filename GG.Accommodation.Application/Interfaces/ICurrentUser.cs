namespace GG.Accommodation.Application.Interfaces;

// --- Current user abstraction ---
// Resolves the authenticated actor from the ambient HTTP context so application
// services can attribute audit entries without threading user ids/emails through
// every service signature. Implemented in the API layer with IHttpContextAccessor.
public interface ICurrentUser
{
    Guid? UserId { get; }
    string? Email { get; }
}