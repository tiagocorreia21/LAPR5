namespace Domain.DTO.VesselVisitNotification;

/// <summary>
/// Request DTO for approving a vessel visit notification
/// </summary>
public class ApproveVisitNotificationRequestDto
{
    /// <summary>
    /// The ID of the dock to assign to this visit
    /// </summary>
    public string DockId { get; set; }
    
    /// <summary>
    /// The ID of the officer approving the visit (for audit purposes)
    /// </summary>
    public string OfficerId { get; set; }

    public ApproveVisitNotificationRequestDto(string dockId, string officerId)
    {
        DockId = dockId;
        OfficerId = officerId;
    }
}

