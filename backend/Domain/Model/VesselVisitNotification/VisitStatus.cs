namespace Domain.Model.VesselVisitNotification;

public enum VisitStatus
{
    IN_PROGRESS,    // SAR is still editing/completing the notification
    SUBMITTED,      // SAR completed and submitted for Port Authority approval
    PENDING,        // Awaiting Port Authority review (legacy, similar to SUBMITTED)
    APROVED,        // Port Authority approved with dock assignment
    REJECTED,       // Port Authority rejected with reason
    SCHEDULED,      // Visit is scheduled
    COMPLETED,      // Visit completed
    CANCELLED       // Visit cancelled
}