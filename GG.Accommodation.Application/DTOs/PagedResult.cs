namespace GG.Accommodation.Application.DTOs;

// Generic paged response envelope. Reused by admin listings (users, payments)
// that accept page/pageSize query params. Wrap in Ok(PagedResult<T>) so
// clients can render a pager without a second count request.
public record PagedResult<T>(
    IEnumerable<T> Items,
    int TotalCount,
    int Page,
    int PageSize
);
