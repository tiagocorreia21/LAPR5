using Domain.Model.Vessel;

namespace Domain.DTO;

public class VesselRecordDto
{
    public VesselRecordID? Id { get; set; }
    public string? UniqueIdentifier { get; set; }
    public string ImoNumber { get; set; }
    public string VesselName { get; set; }
    public string VesselTypeId { get; set; }
    public string Operator { get; set; }

    public VesselRecordDto(
        VesselRecordID id,
        string uniqueIdentifier,
        string imoNumber,
        string vesselName,
        string vesselTypeId,
        string @operator)
    {
        Id = id;
        UniqueIdentifier = uniqueIdentifier;
        ImoNumber = imoNumber;
        VesselName = vesselName;
        VesselTypeId = vesselTypeId;
        Operator = @operator;
    }
}