using Domain.Model.Container;

namespace Domain.DTO.VesselVisitNotification;

public class ContainerDto
{
    public string IsoNumber { get; set; }
    public CargoType CargoType { get; set; }
    public int Bay { get; set; }
    public int Row { get; set; }
    public int Tier { get; set; }

    public ContainerDto(string isoNumber, CargoType cargoType, int bay, int row, int tier)
    {
        IsoNumber = isoNumber;
        CargoType = cargoType;
        Bay = bay;
        Row = row;
        Tier = tier;
    }
}

