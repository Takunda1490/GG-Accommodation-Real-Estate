namespace GG.Accommodation.Application.DTOs;

// Request body for POST /api/properties/{id}/contact-agent — the "Contact
// Agent" form on PropertyDetail. Sends an email to the property's agent
// (or landlord if no agent is assigned) using the existing IEmailService.
public record ContactAgentDto(string Name, string Email, string Message);
