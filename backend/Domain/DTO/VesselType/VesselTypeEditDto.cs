namespace Domain.DTO;

public class VesselTypeEditDto
{
    public string? Name { get; set; }
    
    public string? Description { get; set; }
    
    public int? CapacityValue { get; set; }
    
    public string? Category { get; set; }
    
    public int? MaxRows { get; set; }
    
    public int? MaxBays { get; set; }
    
    public int? MaxTiers { get; set; }

    public VesselTypeEditDto(
        string? name,
        string? description,
        int? capacityValue,
        string? category,
        int? maxRows,
        int? maxBays,
        int? maxTiers)
    {
        Name = name;
        Description = description;
        CapacityValue = capacityValue;
        Category = category;
        MaxRows = maxRows;
        MaxBays = maxBays;
        MaxTiers = maxTiers;
    }
}