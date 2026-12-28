using AutoMapper;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Domain.Entities;
using GG.Accommodation.Domain.ValueObjects;

namespace GG.Accommodation.Application.Mapping;

// --- AutoMapper profile ---
// Maps between domain entities and application DTOs.
public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // Map value objects to DTOs
        CreateMap<Address, AddressDto>();
        CreateMap<Money, MoneyDto>();
        CreateMap<PropertyImage, PropertyImageDto>();

        // Map Property -> PropertyDto
        CreateMap<Property, PropertyDto>()
            .ForMember(d => d.Address, o => o.MapFrom(s => s.Address))
            .ForMember(d => d.Price, o => o.MapFrom(s => s.Price))
            .ForMember(d => d.Images, o => o.MapFrom(s => s.Images.OrderBy(i => i.SortOrder)))
            .ForMember(d => d.IsPaywalled, o => o.MapFrom(s => s.IsPaywalled))
            .ForMember(d => d.AccessFee, o => o.MapFrom(s => s.AccessFee));

                // Map Lease -> LeaseDto
        CreateMap<Lease, LeaseDto>()
            .ForMember(d => d.MonthlyRent, o => o.MapFrom(s => s.MonthlyRent))
            .ForMember(d => d.SecurityDeposit, o => o.MapFrom(s => s.SecurityDeposit))
            .ForMember(
                d => d.TenantName,
                o => o.MapFrom(s => s.Tenant != null ? s.Tenant.FullName : null)
            )
            .ForMember(
                d => d.PropertyTitle,
                o => o.MapFrom(s => s.Property != null ? s.Property.Title : null)
            )
            .ForMember(
                d => d.LandlordName,
                o => o.MapFrom(s => s.Landlord != null ? s.Landlord.FullName : null)
            )
            .ForMember(
                d => d.AgentName,
                o => o.MapFrom(s => s.Agent != null ? s.Agent.FullName : null)
            );

        // Map Payment -> PaymentDto
                // Map Payment -> PaymentDto
        CreateMap<Payment, PaymentDto>()
            .ForMember(d => d.Amount, o => o.MapFrom(s => s.Amount.Amount))
            .ForMember(d => d.Status, o => o.MapFrom(s => s.Status.ToString()))
            .ForMember(d => d.CreatedAt, o => o.MapFrom(s => s.CreatedAt))
            .ForMember(
                d => d.PropertyId,
                o => o.MapFrom(s => s.Lease != null ? (Guid?)s.Lease.PropertyId : null)
            )
            .ForMember(
                d => d.TenantName,
                o => o.MapFrom(s => s.Tenant != null ? s.Tenant.FullName : null)
            )
            .ForMember(
                d => d.PropertyTitle,
                o =>
                    o.MapFrom(s =>
                        s.Lease != null && s.Lease.Property != null
                            ? s.Lease.Property.Title
                            : null
                    )
            );

                // Map User -> UserDto
        CreateMap<User, UserDto>()
            .ForMember(d => d.Role, o => o.MapFrom(s => s.Role.ToString()));

        // Map Notification -> NotificationDto
        // Convention maps Id/UserId/Type/Title/Message/IsRead/ReadAt/
        // RelatedEntityId/RelatedEntityType/CreatedAt. The two new name
        // fields come from the User nav when included — null otherwise.
        CreateMap<Notification, NotificationDto>()
            .ForMember(
                d => d.UserEmail,
                o => o.MapFrom(s => s.User != null ? s.User.Email : null)
            )
            .ForMember(
                d => d.UserName,
                o => o.MapFrom(s => s.User != null ? s.User.FullName : null)
            );
    }
}
