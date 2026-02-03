using Domain.DTO.ShippingAgent;
using Domain.Model;
using Domain.Model.Shared;
using Domain.Model.ShippingAgentOrganization;

namespace Domain.Factory;

public class ShippingAgentOrganizationFactory
{
    public static ShippingAgentOrganization BuildShippingAgentOrganization(ShippingAgentOrganizationDTO dto)
    {
        Name legalName = new Name(dto.LegalName);
        
        Name alternativeName = new Name(dto.AlternativeName);
        
        ShippingAgentOrganizationIdentifier identifier = new ShippingAgentOrganizationIdentifier(dto.Identifier);
        
        Address address = new Address(dto.Street, dto.PostalCode);
        
        TaxNumber taxNumber = TaxNumber.Create(dto.TaxNumber);

        ShippingAgentOrganization newSao = new ShippingAgentOrganization(identifier, legalName, alternativeName, address, taxNumber);

        return newSao;
    }
}