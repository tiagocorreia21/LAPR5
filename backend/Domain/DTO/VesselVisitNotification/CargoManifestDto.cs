using Domain.Model.CargoManifest;

namespace Domain.DTO.VesselVisitNotification;

public class CargoManifestDto
{
    public CargoManifestID? Id { get; set; }
    public ManifestType ManifestType { get; set; }
    public List<ContainerDto> Containers { get; set; }

    public CargoManifestDto(
        CargoManifestID? id,
        ManifestType manifestType,
        List<ContainerDto> containers)
    {
        Id = id;
        ManifestType = manifestType;
        Containers = containers ?? new List<ContainerDto>();
    }

    /// <summary>
    /// Gets the total number of containers in this cargo manifest.
    /// </summary>
    /// <returns>The count of containers.</returns>
    public int GetTotalContainers() => Containers?.Count ?? 0;
}

