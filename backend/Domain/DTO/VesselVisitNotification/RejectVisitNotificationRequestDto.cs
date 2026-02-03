namespace Domain.DTO.VesselVisitNotification;

/// <summary>
/// Request DTO for rejecting a vessel visit notification
/// </summary>
public class RejectVisitNotificationRequestDto
{
    /// <summary>
    /// The reason for rejecting the visit notification
    /// </summary>
    public string RejectionReason { get; set; }
    
    /// <summary>
    /// The ID of the officer rejecting the visit (for audit purposes)
    /// </summary>
    public string OfficerId { get; set; }

    public RejectVisitNotificationRequestDto(string rejectionReason, string officerId)
    {
        RejectionReason = rejectionReason;
        OfficerId = officerId;
    }
}

