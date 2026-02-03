using Domain.Model.VesselVisitNotification;
using Domain.Model.CargoManifest;

namespace DataModel.Model;

public class VesselVisitNotificationsModel
{
    public VisitNotificationID Id { get; set; }
    public VisitStatus Status { get; set; }
    public int? Volume { get; set; }
    
    // CrewInfo properties
    public string CaptainName { get; set; }
    public int CrewCount { get; set; }
    public List<string> SafetyOfficers { get; set; }
    
    // ETA/ETD properties
    public DateTime EntryDate { get; set; }
    public DateTime? ExitDate { get; set; }
    
    public string? RejectionReason { get; set; }
    
    // CargoManifest
    public CargoManifestID? CargoManifestId { get; set; }

    // Parameterless constructor for EF and serialization
    public VesselVisitNotificationsModel() 
    {
        SafetyOfficers = new List<string>();
    }

    // Constructor from domain entity
    public VesselVisitNotificationsModel(VisitNotification visitNotification)
    {
        Id = visitNotification.Id;
        Status = visitNotification.Status;
        Volume = visitNotification.Volume?.Value;
        
        // CrewInfo
        CaptainName = visitNotification.CrewInfo.CaptainName;
        CrewCount = visitNotification.CrewInfo.CrewCount;
        SafetyOfficers = visitNotification.CrewInfo.SafetyOfficers.ToList();
        
        // ETA/ETD
        EntryDate = visitNotification.ETA.EntryDate;
        ExitDate = visitNotification.ETD?.ExitDate;
        
        RejectionReason = visitNotification.RejectionReason?.Value;
        CargoManifestId = visitNotification.CargoManifestId;
    }
}

