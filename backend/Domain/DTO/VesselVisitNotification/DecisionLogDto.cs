using Domain.Model.VesselVisitNotification;

namespace Domain.DTO.VesselVisitNotification;

public class DecisionLogDto
{
    public DateTime Timestamp { get; set; }
    public string OfficerId { get; set; }
    public DecisionOutcome Outcome { get; set; }
    public string? Notes { get; set; }

    public DecisionLogDto(DateTime timestamp, string officerId, DecisionOutcome outcome, string? notes = null)
    {
        Timestamp = timestamp;
        OfficerId = officerId;
        Outcome = outcome;
        Notes = notes;
    }
}

