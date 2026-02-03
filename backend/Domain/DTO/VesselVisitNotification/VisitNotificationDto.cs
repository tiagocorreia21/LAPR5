﻿using Domain.Model.VesselVisitNotification;
using Domain.Model.CargoManifest;
using Domain.Model.Dock;
using Domain.Model.Vessel;
using Domain.Model.ShippingAgentRepresentative;

namespace Domain.DTO.VesselVisitNotification;

public class VisitNotificationDto
{
    public string? Id { get; set; }
    public string Status { get; set; } // Status name as string (e.g., "IN_PROGRESS", "SUBMITTED")
    public int? Volume { get; set; } // Nullable - número de contentores
    
    // CrewInfo properties
    public string CaptainName { get; set; }
    public int CrewCount { get; set; }
    public List<string> SafetyOfficers { get; set; }
    
    // ETA/ETD properties
    public DateTime EntryDate { get; set; } // ETA
    public DateTime? ExitDate { get; set; } // ETD - nullable
    
    public string? RejectionReason { get; set; } // Nullable
    
    // CargoManifest - usando DTO específico
    public CargoManifestDto? CargoManifest { get; set; }
    
    // Assigned Dock
    public string? AssignedDockId { get; set; }
    public string? AssignedDockName { get; set; } // Dock name for display
    
    // Foreign key references
    public string VesselRecordId { get; set; }
    
    // Vessel details for display
    public string? VesselName { get; set; }
    public string? VesselImo { get; set; }
    public string? VesselMmsi { get; set; }
    
    // Decision audit logs
    public List<DecisionLogDto>? DecisionLogs { get; set; }

    public VisitNotificationDto(
        string? id,
        string status,
        string captainName,
        int crewCount,
        List<string> safetyOfficers,
        DateTime entryDate,
        string vesselRecordId,
        int? volume = null,
        DateTime? exitDate = null,
        string? rejectionReason = null,
        CargoManifestDto? cargoManifest = null,
        string? assignedDockId = null,
        string? assignedDockName = null,
        List<DecisionLogDto>? decisionLogs = null,
        string? vesselName = null,
        string? vesselImo = null,
        string? vesselMmsi = null)
    {
        Id = id;
        Status = status;
        CaptainName = captainName;
        CrewCount = crewCount;
        SafetyOfficers = safetyOfficers;
        EntryDate = entryDate;
        VesselRecordId = vesselRecordId;
        Volume = volume;
        ExitDate = exitDate;
        RejectionReason = rejectionReason;
        CargoManifest = cargoManifest;
        AssignedDockId = assignedDockId;
        AssignedDockName = assignedDockName;
        DecisionLogs = decisionLogs;
        VesselName = vesselName;
        VesselImo = vesselImo;
        VesselMmsi = vesselMmsi;
    }
}

