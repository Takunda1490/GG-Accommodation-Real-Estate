namespace GG.Accommodation.Application.DTOs;

// Request body for PATCH /api/properties/{id}/status.
// Valid statuses: Available, Sold, Rented, Pending (PropertyStatus enum).
public record SetPropertyStatusRequest(string Status);
