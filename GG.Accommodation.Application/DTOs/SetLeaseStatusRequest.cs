namespace GG.Accommodation.Application.DTOs;

// Request body for PATCH /api/leases/{id}/status.
// Valid values: Active, Expired, Terminated (validated by
// Lease.ChangeStatus — throws ArgumentException on invalid).
public record SetLeaseStatusRequest(string Status);
