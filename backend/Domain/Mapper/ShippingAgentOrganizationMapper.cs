using Domain.DTO.ShippingAgent;
using Domain.Model.ShippingAgentOrganization;

namespace Domain.Mapper;

public class ShippingAgentOrganizationMapper
{
    public static IEnumerable<ShippingAgentOrganizationDTO> ToDto(Task<IEnumerable<ShippingAgentOrganization>> saoList)
    {
        var dtoList = new List<ShippingAgentOrganizationDTO>();

        foreach (var sao in saoList.Result)
        {
            dtoList.Add(ToDto(sao));
        }
        return dtoList;
    }

    public static ShippingAgentOrganizationDTO ToDto(ShippingAgentOrganization sao)
    {
        var dto = new ShippingAgentOrganizationDTO
        {
            Id = sao.Id,
            TaxNumber = sao.TaxNumber.FullVatNumber,
            LegalName = sao.LegalName.NameString,
            AlternativeName = sao.AlternativeName.NameString,
            Identifier = sao.Identifier.Identifier,
            Street = sao.Address.Street,
            PostalCode = sao.Address.PostalCode,
        };

        return dto;
    }

    public static ShippingAgentOrganizationDTO ToDto(Task<ShippingAgentOrganization> saoTask)
    {
        var sao = saoTask.Result;
        return ToDto(sao);
    }
}
