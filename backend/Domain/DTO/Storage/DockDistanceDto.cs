namespace Domain.DTO.Storage;

/// <summary>
/// DTO for representing the distance between a storage area and a dock.
/// Used for logistics planning and optimization.
/// </summary>
public class DockDistanceDto
{
    public string DockId { get; set; } = string.Empty;
    public decimal DistanceInMeters { get; set; }

    public DockDistanceDto()
    {
    }

    public DockDistanceDto(string dockId, decimal distanceInMeters)
    {
        DockId = dockId;
        DistanceInMeters = distanceInMeters;
    }
}

