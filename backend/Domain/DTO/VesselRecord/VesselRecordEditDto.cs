namespace Domain.DTO;

public class VesselRecordEditDto
{
    public string? ImoNumber { get; set; }
    
    public string? VesselName { get; set; }
    
    public string? VesselTypeId { get; set; }
    
    public string? Operator { get; set; }

    public VesselRecordEditDto(string? imoNumber, string? vesselName, string? vesselTypeId, string? @operator)
    {
        ImoNumber = imoNumber;
        VesselName = vesselName;
        VesselTypeId = vesselTypeId;
        Operator = @operator;
    }
}