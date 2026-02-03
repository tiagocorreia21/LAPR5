using Domain.Model.Vessel;

namespace Domain.DTO;

public class VesselTypeDto
{
    public VesselTypeID? Id { get; set; }
    public string? UniqueIdentifier { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public int CapacityValue { get; set; }
    public string Category { get; set; }
    public int MaxRows { get; set; }
    public int MaxBays { get; set; }
    public int MaxTiers { get; set; }

    public VesselTypeDto(
        VesselTypeID id,
        string uniqueIdentifier,
        string name,
        string description,
        int capacityValue,
        string category,
        int maxRows,
        int maxBays,
        int maxTiers)
    {
        Id = id;
        UniqueIdentifier = uniqueIdentifier;
        Name = name;
        Description = description;
        CapacityValue = capacityValue;
        Category = category;
        MaxRows = maxRows;
        MaxBays = maxBays;
        MaxTiers = maxTiers;
    }
}