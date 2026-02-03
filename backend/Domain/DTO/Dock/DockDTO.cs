using System.Text.Json.Serialization;
using Domain.Model.Dock;
using Domain.Model.Storage;
using Domain.Model.Vessel;
using TodoApi.Models.FisicalResources;

namespace Domain.DTO.Dock;

public class DockDto
{
    public string? Id { get; set; }

    //used string.Empty to avoid null values in strings
    public string Name { get; set; } = string.Empty;
    public string Dockside { get; set; } = string.Empty;
    public int Location { get; set; }
    public double Length { get; set; }
    public double Depth { get; set; }
    public int MaxTeu { get; set; }
    public double MaxDraft { get; set; }
    public string Status { get; set; } = string.Empty;

    // Changed to List<string> to accept GUIDs from JSON
    public List<string>? ResourceIds { get; set; }
    
    // Changed to List<string> to accept GUIDs from JSON
    public List<string>? AllowedVesselTypeIds { get; set; }
    
    // List of storage area IDs served by this dock
    public List<string>? StorageAreaIds { get; set; }

    // Parameterless constructor for JSON deserialization
    [JsonConstructor]
    public DockDto()
    {
    }

    // Constructor for creating from domain model (used by Service layer)
    public DockDto(
        DockID id,
        string name,
        string dockside,
        int location,
        double length,
        double depth,
        int maxTeu,
        double maxDraft,
        DockStatus status,
        List<ResourceID>? resourceIds = null,
        List<VesselTypeID>? allowedVesselTypeIds = null,
        List<StorageAreaID>? storageAreaIds = null)
    {
        Id = id.AsString();
        Name = name;
        Dockside = dockside;
        Location = location;
        Length = length;
        Depth = depth;
        MaxTeu = maxTeu;
        MaxDraft = maxDraft;
        Status = status.ToString();
        // Convert ResourceID objects to strings
        ResourceIds = resourceIds?.Select(r => r.AsString()).ToList();
        // Convert VesselTypeID objects to strings
        AllowedVesselTypeIds = allowedVesselTypeIds?.Select(v => v.AsString()).ToList();
        // Convert StorageAreaID objects to strings
        StorageAreaIds = storageAreaIds?.Select(s => s.AsString()).ToList();
    }
}