using GG.Accommodation.Domain.Entities;

namespace GG.Accommodation.Domain.Interfaces;

// --- User repository interface ---
// Data access contract for User entities.
public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id);
    Task<User?> GetByEmailAsync(string email);
    Task<IEnumerable<User>> GetAllAsync();
    Task AddAsync(User user);
    Task UpdateAsync(User user);
    Task DeleteAsync(Guid id);
}
