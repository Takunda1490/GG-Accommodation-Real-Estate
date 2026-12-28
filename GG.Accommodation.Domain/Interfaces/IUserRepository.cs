using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.Enums;

namespace GG.Accommodation.Domain.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id);
    Task<User?> GetByEmailAsync(string email);
    Task<IEnumerable<User>> GetAllAsync();
    Task AddAsync(User user);
    Task UpdateAsync(User user);
    Task DeleteAsync(Guid id);

    // Paged listing for the admin user management page. Search matches Email or
    // FullName case-insensitively (PostgreSQL ILIKE). Role filter is optional.
    // Returns (page of users ordered by Email, total row count before paging).
    Task<(IEnumerable<User> Items, int TotalCount)> GetPagedAsync(
        string? search,
        Role? role,
        int page,
        int pageSize
    );
        // Total user count — admin dashboard.
    Task<int> CountAsync();
}
