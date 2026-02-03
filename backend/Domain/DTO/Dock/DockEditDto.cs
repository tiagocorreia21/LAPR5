using System.ComponentModel.DataAnnotations;
using Domain.Model.Dock;
using Domain.Model.Storage;
using Domain.Model.Vessel;
using TodoApi.Models.FisicalResources;

namespace Domain.DTO.Dock;

public class DockEditDto
{
    public string? Name { get; set; }
    
    public string? Dockside { get; set; }
    
    public int? Location { get; set; }
    
    public double? Length { get; set; }
    
    public double? Depth { get; set; }
    
    public int? MaxTeu { get; set; }
    
    public double? MaxDraft { get; set; }
    
    public List<string>? ResourceIds { get; set; }
    
    public DockStatus? Status { get; set; }
    
    public List<VesselTypeID>? AllowedVesselTypeIds { get; set; }
    
    public List<string>? StorageAreaIds { get; set; }

    public DockEditDto(string? name, string? dockside, int? location, double? length, double? depth, int? maxTeu, double? maxDraft, List<string>? resourceIds, DockStatus? status, List<VesselTypeID>? allowedVesselTypeIds = null, List<string>? storageAreaIds = null)
    {
        Name = name;
        Dockside = dockside;
        Location = location;
        Length = length;
        Depth = depth;
        MaxTeu = maxTeu;
        MaxDraft = maxDraft;
        ResourceIds = resourceIds;
        Status = status;
        AllowedVesselTypeIds = allowedVesselTypeIds;
        StorageAreaIds = storageAreaIds;
    }
}