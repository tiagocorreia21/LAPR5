using Domain.Model.Storage;

namespace Domain.DTO.Storage;

public class StorageAreaDto
{
    public string? Id { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public int MaxCapacity { get; set; }
    public int CurrentOccupancy { get; set; }
    
    // For yards that serve specific docks (empty list = serves all docks by default)
    public List<string>? ServedDockIds { get; set; }
    
    // Distance information for logistics planning
    public List<DockDistanceDto>? DockDistances { get; set; }
    
    // Indicates if this storage area serves all docks in the port
    public bool ServesAllDocks { get; set; }

    // Parameterless constructor for JSON deserialization
    public StorageAreaDto()
    {
    }

    // Constructor for creating from domain model (used by Service layer)
    public StorageAreaDto(
        StorageAreaID id,
        string type,
        string name,
        string location,
        int maxCapacity,
        int currentOccupancy,
        List<string>? servedDockIds = null,
        List<DockDistanceDto>? dockDistances = null,
        bool servesAllDocks = false)
    {
        Id = id.AsString();
        Type = type;
        Name = name;
        Location = location;
        MaxCapacity = maxCapacity;
        CurrentOccupancy = currentOccupancy;
        ServedDockIds = servedDockIds;
        DockDistances = dockDistances;
        ServesAllDocks = servesAllDocks;
    }
}

