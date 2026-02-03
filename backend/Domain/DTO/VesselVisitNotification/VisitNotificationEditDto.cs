﻿using Domain.Model.VesselVisitNotification;
using Domain.Model.CargoManifest;
using Domain.Model.Vessel;
using Domain.Model.ShippingAgentRepresentative;

namespace Domain.DTO.VesselVisitNotification;

public class VisitNotificationEditDto
{
    public int? Volume { get; set; }
    
    // CrewInfo properties - all optional for editing
    public string? CaptainName { get; set; }
    public int? CrewCount { get; set; }
    public List<string>? SafetyOfficers { get; set; }
    
    // ETA/ETD properties
    public DateTime? EntryDate { get; set; } // ETA
    public DateTime? ExitDate { get; set; } // ETD
    
    public VisitStatus? Status { get; set; }
    public string? RejectionReason { get; set; }
    
    public CargoManifestID? CargoManifestId { get; set; }
    
    // New foreign key references - optional for editing
    public VesselRecordID? VesselRecordId { get; set; }
    public ShippingAgentRepresentativeID? ShippingAgentRepresentativeId { get; set; }

    public VisitNotificationEditDto(
        int? volume = null,
        string? captainName = null,
        int? crewCount = null,
        List<string>? safetyOfficers = null,
        DateTime? entryDate = null,
        DateTime? exitDate = null,
        VisitStatus? status = null,
        string? rejectionReason = null,
        CargoManifestID? cargoManifestId = null,
        VesselRecordID? vesselRecordId = null,
        ShippingAgentRepresentativeID? shippingAgentRepresentativeId = null)
    {
        Volume = volume;
        CaptainName = captainName;
        CrewCount = crewCount;
        SafetyOfficers = safetyOfficers;
        EntryDate = entryDate;
        ExitDate = exitDate;
        Status = status;
        RejectionReason = rejectionReason;
        CargoManifestId = cargoManifestId;
        VesselRecordId = vesselRecordId;
        ShippingAgentRepresentativeId = shippingAgentRepresentativeId;
    }
}

