namespace Domain.DTO.ShippingAgent;

public class ShippingAgentOrganizationDTO
{
    public long Id { get; set; }
    public string LegalName { get; set; }
    public string AlternativeName { get; set; }
    public string Identifier { get; set; }
    public string Street { get; set; }
    public string PostalCode { get; set; }
    public string TaxNumber { get; set; }
    
    public ShippingAgentOrganizationDTO()
    {
    }

    public ShippingAgentOrganizationDTO(long id, string legalName, string alternativeName, string identifier, string street, string postalCode, string taxNumber)
    {
        Id = id;
        LegalName = legalName;
        AlternativeName = alternativeName;
        Identifier = identifier;
        Street = street;
        PostalCode = postalCode;
        TaxNumber = taxNumber;
    }
}