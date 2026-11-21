namespace GG.Accommodation.Domain.Interfaces;

// --- News service interface ---
// Contract for fetching and caching real-estate news items.
public interface INewsService
{
    Task<IEnumerable<NewsItem>> GetLatestNewsAsync(int count = 10);
    Task<NewsItem?> GetNewsByIdAsync(Guid id);
    Task CacheNewsAsync(IEnumerable<NewsItem> newsItems);
}

// --- News item record ---
public record NewsItem(Guid Id, string Title, string Content, string Source, string Url, DateTime CachedAt);
