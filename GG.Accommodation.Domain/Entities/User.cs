using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Domain.Entities;

// --- User entity ---
// Represents an application user (admin, agent, landlord, or tenant).
public class User : AuditableEntity
{
    public string Email { get; protected set; } = string.Empty;
    public string FullName { get; protected set; } = string.Empty;
    public string? Phone { get; protected set; }
    public string? AvatarUrl { get; protected set; }
    public Role Role { get; protected set; }
    public bool IsActive { get; protected set; } = true;

    protected User() { }

    public User(
        string email,
        string fullName,
        Role role,
        string? phone = null,
        string? avatarUrl = null
    )
    {
        Email = email;
        FullName = fullName;
        Role = role;
        Phone = phone;
        AvatarUrl = avatarUrl;
    }

    protected User(
        Guid id,
        string email,
        string fullName,
        Role role,
        string? phone = null,
        string? avatarUrl = null
    )
        : base(id)
    {
        Email = email;
        FullName = fullName;
        Role = role;
        Phone = phone;
        AvatarUrl = avatarUrl;
    }

    // Factory method to create a user with an explicit Supabase auth GUID
    public static User WithSupabaseId(
        Guid supabaseId,
        string email,
        string fullName,
        Role role,
        string? phone = null,
        string? avatarUrl = null
    )
    {
        return new User(supabaseId, email, fullName, role, phone, avatarUrl);
    }

    // Updates user profile information
    public void UpdateProfile(string fullName, string? phone = null, string? avatarUrl = null)
    {
        FullName = fullName;
        Phone = phone;
        AvatarUrl = avatarUrl;
        UpdateTimestamp();
    }

    // Activates/deactivates the user. Separate from soft-delete (IsDeleted):
    // deactivated users remain in the DB and are still visible to admins, but
    // should not be able to act. Enforcement of the flag is a follow-up.
    public void SetActive(bool active)
    {
        if (IsActive == active)
            return;

        IsActive = active;
        UpdateTimestamp();
    }

    public void ChangeRole(Role newRole)
    {
        if (Role == newRole)
            return;

        Role = newRole;
        UpdateTimestamp();
    }
}
