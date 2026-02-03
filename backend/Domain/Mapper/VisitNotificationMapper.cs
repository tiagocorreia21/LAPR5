using Domain.DTO.VesselVisitNotification;
using Domain.Model.VesselVisitNotification;

namespace Domain.Mapper;

public static class VisitNotificationMapper
{
    public static VisitNotificationDto ToDto(this VisitNotification notification, 
        string? vesselName = null, 
        string? vesselImo = null, 
        string? vesselMmsi = null,
        string? dockName = null)
    {
        return new VisitNotificationDto(
            id: notification.Id?.AsString(),
            status: notification.Status.ToString(), // Convert enum to string
            captainName: notification.CrewInfo.CaptainName,
            crewCount: notification.CrewInfo.CrewCount,
            safetyOfficers: notification.CrewInfo.SafetyOfficers.ToList(),
            entryDate: notification.ETA.EntryDate,
            vesselRecordId: notification.VesselRecordId.AsString(),
            volume: notification.Volume?.Value,
            exitDate: notification.ETD?.ExitDate,
            rejectionReason: notification.RejectionReason?.Value,
            cargoManifest: null, // TODO: Map CargoManifest if needed
            assignedDockId: notification.AssignedDockId?.AsString(),
            assignedDockName: dockName,
            decisionLogs: notification.DecisionLogs?.Select(log => new DecisionLogDto(
                log.Timestamp,
                log.OfficerId,
                log.Outcome,
                log.Notes
            )).ToList(),
            vesselName: vesselName,
            vesselImo: vesselImo,
            vesselMmsi: vesselMmsi
        );
    }
}
