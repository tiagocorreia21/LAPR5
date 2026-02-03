namespace DataModel.Model
{
    /// <summary>
    /// Auxiliary table for many-to-many relationship between Docks and VesselTypes
    /// </summary>
    public class DockAllowedVesselType
    {
        public string DockId { get; set; } = null!;
        public string VesselTypeId { get; set; } = null!;
    }
}

