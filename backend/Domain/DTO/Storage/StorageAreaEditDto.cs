namespace Domain.DTO.Storage;

public class StorageAreaEditDto
{
    public string? Name { get; set; }
    
    public string? Location { get; set; }
    
    public int? MaxCapacity { get; set; }
    
    public int? CurrentOccupancy { get; set; }
    
    public List<string>? ServedDockIds { get; set; }
    
    public List<DockDistanceDto>? DockDistances { get; set; }

    public StorageAreaEditDto()
    {
    }

    public StorageAreaEditDto(
        string? name, 
        string? location, 
        int? maxCapacity, 
        int? currentOccupancy, 
        List<string>? servedDockIds = null,
        List<DockDistanceDto>? dockDistances = null)
    {
        Name = name;
        Location = location;
        MaxCapacity = maxCapacity;
        CurrentOccupancy = currentOccupancy;
        ServedDockIds = servedDockIds;
        DockDistances = dockDistances;
    }
}

